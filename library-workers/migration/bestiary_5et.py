"""Read stat blocks from structured bestiary data (5etools' JSON format) for printings the catalog
still holds as a summary, and write a copy of the catalog in which those printings carry the full
block, for parse5e.py to convert:

    python3 -I library-workers/migration/bestiary_5et.py <bestiary-dir> <held-catalog-dir> <out-dir>

<bestiary-dir> holds the `bestiary-*.json`, `legendarygroups.json` and `template.json` files.
A printing is matched by the bestiary link in its References. Blocks written as a copy of another
creature with changes (`_copy`) are resolved first. A block is used only when its armour class,
hit points and challenge agree with what the catalog already records; the rest are listed in
<out-dir>/bestiary-mismatch.txt. The printing keeps its own description, references and notes.
"""
import copy, glob, json, os, re, sys, urllib.parse

ABN = {'str': 'Strength', 'dex': 'Dexterity', 'con': 'Constitution', 'int': 'Intelligence', 'wis': 'Wisdom', 'cha': 'Charisma'}
SIZE = {'T': 'Tiny', 'S': 'Small', 'M': 'Medium', 'L': 'Large', 'H': 'Huge', 'G': 'Gargantuan'}
ALIGN = {'L': 'lawful', 'N': 'neutral', 'C': 'chaotic', 'G': 'good', 'E': 'evil', 'U': 'unaligned', 'A': 'any alignment'}
FIVE_E = {'2014 fifth edition', '2024 fifth edition', '2014 fifth edition compatible', '2024 fifth edition compatible', 'Fifth edition compatible', None}
KEEP = {'description', 'habitats', 'habitat', 'appearance', 'printed source', 'references', 'lore topics in the source',
        'treasure', 'adapted from', 'source notes', 'printing note', 'encounter ecology', 'at the table', 'table notes'}


def atk(code, v2024):
  parts = code.split(',')
  if v2024 or code in ('m', 'r', 'm,r'):
    kinds = {'m': 'Melee', 'r': 'Ranged'}
    return ' or '.join(kinds[p[0]] for p in parts) + ' Attack Roll:'
  kinds = {'mw': 'Melee Weapon', 'rw': 'Ranged Weapon', 'ms': 'Melee Spell', 'rs': 'Ranged Spell'}
  names = [kinds[p] for p in parts]
  if len(names) == 2 and names[0].endswith('Weapon') and names[1].endswith('Weapon'):
    return 'Melee or Ranged Weapon Attack:'
  return ' or '.join(names) + ' Attack:'


def tag(m, v2024):
  name, _, rest = m.group(1).partition(' ')
  args = rest.split('|')
  if name in ('atk',): return atk(rest, False)
  if name == 'atkr': return atk(rest, True)
  if name == 'hit': return ('+' if not rest.startswith('-') else '') + rest
  if name == 'h': return 'Hit: '
  if name == 'hom': return 'Hit or Miss: '
  if name == 'm': return 'Miss: '
  if name == 'actSave': return ABN[rest] + ' Saving Throw:'
  if name == 'actSaveFail': return ('Failure by ' + rest + ' or More:') if rest else 'Failure:'
  if name == 'actSaveSuccess': return 'Success:'
  if name == 'actSaveSuccessOrFail': return 'Failure or Success:'
  if name == 'actTrigger': return 'Trigger:'
  if name == 'actResponse': return 'Response:'
  if name == 'recharge': return '(Recharge ' + (rest + '–6' if rest and rest != '6' else '6') + ')'
  if name == 'dc': return 'DC ' + args[0]
  if name == 'chance': return (args[1] if len(args) > 1 and args[1] else args[0] + ' percent')
  if name in ('damage', 'dice', 'd20', 'scaledice', 'scaledamage'):
    if name in ('scaledice', 'scaledamage'): return args[-1] if len(args) >= 3 else args[0]
    t = args[0].replace('+', ' + ').replace(' -', ' - ')
    return re.sub(r'\s+', ' ', t).strip()
  if name == 'note': return rest
  if name in ('i', 'b', 'u', 'italic', 'bold'): return rest
  # Tags whose shown text sits further along: {@quickref name|book|chapter|entry|shown}, …
  shown_at = {'quickref': 4, 'classFeature': 5, 'subclassFeature': 7, 'optfeature': 2}
  if name in shown_at: return args[shown_at[name]] if len(args) > shown_at[name] and args[shown_at[name]] else args[0]
  if name == 'filter': return args[0]
  # {@spell name|source|display}, {@condition prone}, {@item …}, {@creature …}, …
  if len(args) >= 3 and args[2]: return args[2]
  return args[0]


def text(x, v2024):
  '''Plain text of a bestiary entry, tags rendered as the book prints them.'''
  if isinstance(x, str):
    s = x
    for _ in range(4):
      s2 = re.sub(r'\{@([^{}]+)\}', lambda m: tag(m, v2024), s)
      if s2 == s: break
      s = s2
    return s
  if isinstance(x, list): return ' '.join(text(y, v2024) for y in x if y is not None)
  if isinstance(x, dict):
    t = x.get('type')
    if t == 'list': return ' '.join(text(i, v2024) for i in x.get('items', []))
    if t in ('item', 'itemSub', 'itemSpell'):
      body = text(x.get('entries') or x.get('entry') or '', v2024)
      name = text(x['name'], v2024) if x.get('name') else ''
      # "Ability:" heads its line as printed; other run-in names end in a full stop.
      return (name + ' ' if name.endswith(':') else name.rstrip('.') + '. ' if name else '') + body
    if t == 'table':
      rows = ['; '.join(text(c, v2024) for c in r) for r in x.get('rows', [])]
      return ' '.join(r + '.' for r in rows)
    if 'entries' in x: return (text(x['name'], v2024).rstrip('.') + '. ' if x.get('name') else '') + text(x['entries'], v2024)
    if 'entry' in x: return text(x['entry'], v2024)
  return ''


def apply_mod(m, prop, mod):
  if mod == 'remove':
    m.pop(prop, None); return True
  mode = mod['mode']
  arr = m.get(prop)
  if mode == 'replaceTxt':
    flags = re.I if mod.get('flags', '') .find('i') >= 0 else 0
    rx = re.compile(mod['replace'], flags)
    def walk(v):
      if isinstance(v, str): return rx.sub(mod['with'], v)
      if isinstance(v, list): return [walk(y) for y in v]
      if isinstance(v, dict): return {k: (walk(w) if k in ('entries', 'entry', 'items', 'headerEntries', 'footerEntries', 'name') and not (k == 'name' and mod.get('props') and 'name' not in mod['props']) else w) for k, w in v.items()}
      return v
    props = [prop] if prop != '*' else ['trait', 'action', 'bonus', 'reaction', 'legendary', 'mythic', 'spellcasting', 'legendaryHeader']
    for p in props:
      if p in m: m[p] = walk(m[p])
    return True
  items = mod.get('items')
  if items is not None and not isinstance(items, list): items = [items]
  if mode == 'appendArr': m[prop] = (arr or []) + items; return True
  if mode == 'prependArr': m[prop] = items + (arr or []); return True
  if mode == 'appendIfNotExistsArr':
    have = {json.dumps(y, sort_keys=True) for y in arr or []}
    m[prop] = (arr or []) + [y for y in items if json.dumps(y, sort_keys=True) not in have]; return True
  if mode == 'insertArr': m[prop] = (arr or [])[:mod['index']] + items + (arr or [])[mod['index']:]; return True
  if mode == 'removeArr':
    names = mod.get('names') or mod.get('items')
    names = names if isinstance(names, list) else [names]
    m[prop] = [y for y in arr or [] if not (isinstance(y, dict) and y.get('name') in names) and y not in names]; return True
  if mode == 'replaceArr':
    rep = mod['replace']
    key = rep if isinstance(rep, str) else rep.get('regex')
    out = []
    done = False
    for y in arr or []:
      nm = y.get('name') if isinstance(y, dict) else y
      hit = (nm == key) if isinstance(rep, str) else bool(nm and re.search(key, nm, re.I if 'i' in rep.get('flags', '') else 0))
      if hit and not done:
        out += items; done = True
      else:
        out.append(y)
    m[prop] = out
    return done
  if mode == 'addSkills':
    m.setdefault('skill', {})
    for k, v in mod['skills'].items():
      m['skill'][k] = v  # rank: resolved later from PB
    m.setdefault('_skillRanks', {}).update(mod['skills'])
    return True
  if mode == 'setProp':
    m[mod['prop']] = mod['value']; return True
  # Templates that shift numbers (Tales from the Yawning Portal's reduced threat).
  if mode in ('scalarAddHit', 'scalarAddDc'):
    tagname = 'hit' if mode == 'scalarAddHit' else 'dc'
    rx = re.compile(r'\{@' + tagname + r' (-?\d+)\}')
    def walk(v):
      if isinstance(v, str): return rx.sub(lambda mm: '{@' + tagname + ' ' + str(int(mm.group(1)) + mod['scalar']) + '}', v)
      if isinstance(v, list): return [walk(y) for y in v]
      if isinstance(v, dict): return {k: walk(w) for k, w in v.items()}
      return v
    if arr is not None: m[prop] = walk(arr)
    return True
  if mode == 'scalarAddProp':
    if not m.get(prop): return True
    for k in list(m[prop]):
      if mod['prop'] in ('*', k) and isinstance(m[prop][k], str) and re.fullmatch(r'[+-]?\d+', m[prop][k]):
        m[prop][k] = f"{int(m[prop][k]) + mod['scalar']:+d}"
    return True
  if mode == 'scalarMultProp':
    v = m[prop][mod['prop']] * mod['scalar']
    m[prop][mod['prop']] = int(v) if mod.get('floor') else round(v)
    return True
  if mode == 'prefixSuffixStringProp':
    if prop == 'hp' and mod['prop'] == 'formula':
      # Halved hit points have no dice of their own: the book's number stands.
      m['hp']['formula'] = 'none'
      return True
    return False
  if mode == 'maxSize':
    order = 'TSMLHG'
    m['size'] = [x if order.index(x) <= order.index(mod['max']) else mod['max'] for x in m['size']]
    return True
  if mode == 'scalarMultXp':
    return True
  return False


def resolve(m, index, templates, depth=0):
  if '_copy' not in m or depth > 5: return m, []
  c = m['_copy']
  base = index.get((c['name'].lower(), c['source'].lower()))
  if not base: return None, [f"copy source not found: {c['name']} ({c['source']})"]
  base, problems = resolve(base, index, templates, depth + 1)
  if base is None: return None, problems
  out = copy.deepcopy(base)
  for k in ('_versions', 'reprintedAs', 'otherSources', 'page', 'srd', 'basicRules', 'srd52', 'basicRules2024', 'hasToken', 'hasFluff', 'hasFluffImages', 'legacy', 'isNpc', 'isNamedCreature', 'familiar', 'variant', 'soundClip', 'altArt', 'dragonCastingColor', 'environment', 'treasure'):
    out.pop(k, None)
  for k, v in m.items():
    if k != '_copy': out[k] = v
  for t in c.get('_templates', []):
    tp = templates.get((t['name'].lower(), t['source'].lower()))
    if not tp: problems.append(f"template not found: {t['name']}"); continue
    for k, v in (tp.get('apply', {}).get('_root') or {}).items(): out[k] = v
    for prop, mods in (tp.get('apply', {}).get('_mod') or {}).items():
      for mod in mods if isinstance(mods, list) else [mods]:
        if not apply_mod(out, prop, mod): problems.append(f'template mod {prop} {mod if isinstance(mod, str) else mod.get("mode")}')
  for prop, mods in (c.get('_mod') or {}).items():
    for mod in mods if isinstance(mods, list) else [mods]:
      try:
        if not apply_mod(out, prop, mod): problems.append(f'mod {prop} {mod if isinstance(mod, str) else mod.get("mode")}')
      except Exception as e:
        problems.append(f'mod {prop} failed: {e}')
  for k, v in (c.get('_trait') or {}).items(): pass
  return out, problems


def crv(c):
  c = c['cr'] if isinstance(c, dict) else c
  return c


def pb_of(cr):
  v = eval(cr) if '/' in cr else float(cr)
  return max(2, -(-int(v) // 4) + 1) if v >= 1 else 2


def mod_(s): return (s - 10) // 2


SKILL_ABILITY = {'acrobatics': 'dex', 'animal handling': 'wis', 'arcana': 'int', 'athletics': 'str', 'deception': 'cha', 'history': 'int',
                 'insight': 'wis', 'intimidation': 'cha', 'investigation': 'int', 'medicine': 'wis', 'nature': 'int', 'perception': 'wis',
                 'performance': 'cha', 'persuasion': 'cha', 'religion': 'int', 'sleight of hand': 'dex', 'stealth': 'dex', 'survival': 'wis'}


def given_pb(m):
  '''The proficiency bonus a block with no challenge rating uses: what its saves and skills add
  over their ability modifier, when they agree (an expert skill adds it twice).'''
  seen = []
  for k, v in (m.get('save') or {}).items():
    if re.fullmatch(r'[+-]?\d+', str(v)): seen.append(int(v) - mod_(m[k]))
  for k, v in (m.get('skill') or {}).items():
    if k in SKILL_ABILITY and re.fullmatch(r'[+-]?\d+', str(v)): seen.append(int(v) - mod_(m[SKILL_ABILITY[k]]))
  cands = [d for d in seen if 2 <= d <= 9]
  if not cands: return None
  pb = min(cands)
  # Every bonus is the proficiency bonus or twice it (expertise).
  return pb if all(d in (pb, 2 * pb) for d in cands) else None


def defense(x, key, v2024):
  out = []
  for d in x or []:
    if isinstance(d, str): out.append(d.split('|')[0])
    elif isinstance(d, dict):
      if 'special' in d: out.append(text(d['special'], v2024)); continue
      inner = defense(d.get(key, []), key, v2024)
      s = (d.get('preNote', '') + ' ' if d.get('preNote') else '') + inner + (' ' + d['note'] if d.get('note') else '')
      out.append(s.strip())
  if not out: return ''
  plain = [o for o in out if ' ' not in o]
  rich = [o for o in out if ' ' in o]
  parts = []
  if plain: parts.append(', '.join(plain))
  parts += rich
  return '; '.join(parts)


def alignment(a):
  if not a: return ''
  if isinstance(a[0], dict):
    return ' or '.join(alignment(x['alignment']) if 'alignment' in x else x.get('special', '') for x in a)
  if a == ['A']: return 'any alignment'
  if a == ['U']: return 'unaligned'
  if a == ['N']: return 'neutral'
  if set(a) == {'L', 'NX', 'C', 'G', 'NY', 'E'}: return 'any alignment'
  if set(a) == {'C', 'G', 'NY', 'E'}: return 'any chaotic alignment'
  if set(a) == {'L', 'G', 'NY', 'E'}: return 'any lawful alignment'
  if set(a) == {'L', 'NX', 'C', 'E'}: return 'any evil alignment'
  if set(a) == {'L', 'NX', 'C', 'G'}: return 'any good alignment'
  if set(a) == {'NX', 'C', 'G', 'NY', 'E'}: return 'any non-lawful alignment'
  if set(a) == {'L', 'NX', 'NY', 'G', 'E'}: return 'any non-chaotic alignment'
  return ' '.join({'NX': 'neutral', 'NY': 'neutral'}.get(x, ALIGN.get(x, x)) for x in a)


def spell_name(s, v2024):
  return text(s, v2024)


def spellcasting(sc, v2024):
  head = text(sc.get('headerEntries', []), v2024)
  tiers = []
  if sc.get('will'): tiers.append('At will: ' + ', '.join(spell_name(s, v2024) for s in sc['will']))
  for k, v in (sc.get('daily') or {}).items():
    n = k.rstrip('e'); each = k.endswith('e')
    tiers.append(f"{n}/day{' each' if each else ''}: " + ', '.join(spell_name(s, v2024) for s in v))
  for lvl, v in sorted((sc.get('spells') or {}).items(), key=lambda kv: int(kv[0])):
    names = ', '.join(spell_name(s, v2024) for s in v.get('spells', []))
    if lvl == '0': tiers.append('Cantrips (at will): ' + names)
    else:
      suffix = {'1': 'st', '2': 'nd', '3': 'rd'}.get(lvl, 'th')
      slots = f" ({v['slots']} slot{'s' if v.get('slots', 0) != 1 else ''})" if 'slots' in v else ''
      tiers.append(f'{lvl}{suffix} level{slots}: ' + names)
  for k, v in (sc.get('rest') or {}).items():
    tiers.append(f"{k.rstrip('e')}/rest{' each' if k.endswith('e') else ''}: " + ', '.join(spell_name(s, v2024) for s in v))
  foot = text(sc.get('footerEntries', []), v2024)
  body = head + (' ' if head else '') + '; '.join(tiers) + ('. ' + foot if foot else '')
  return f"{text(sc.get('name', 'Spellcasting'), v2024)}. {body.strip()}"


# Character notes some books print among the traits: lore, not rules.
NOT_RULES = re.compile(r'^(Roleplaying Information|Personality|Ideals?|Bonds?|Flaws?)$', re.I)


def entries_block(xs, v2024):
  out = []
  for x in xs or []:
    if isinstance(x, dict) and 'name' in x and not NOT_RULES.match(text(x['name'], v2024).strip()):
      name = text(x['name'], v2024).rstrip('.')
      # Named entries nested inside this one (a boss's list of Epic Actions) are abilities of
      # their own, after it.
      own, nested = [], []
      for e in x.get('entries', []):
        items = e.get('items', []) if isinstance(e, dict) and e.get('type') == 'list' else [e]
        for i in items:
          (nested if isinstance(i, dict) and i.get('name') and i.get('type') in ('entries', 'item', 'itemSub', None) else own).append(i)
      if nested and len(name.split()) > 5:
        x = {**x, 'entries': own}
      else:
        nested = []
      body = text(x.get('entries', []), v2024).strip()
      if body and body[-1] not in '.!?:)"”': body += '.'
      # Drakkenheim's bosses open their actions with a run-in sentence ("The Amalgamation always
      # takes its turn on Initiative count 20.") explaining their Epic Actions: it reads as a
      # trait under that name, which the sentence itself uses.
      if len(name.split()) > 5 and 'Epic Action' in body:
        body, name = f'{name}. {body}'.rstrip(':') + ('' if body.endswith('.') else '.'), 'Epic Actions'
      out.append(f"{name}. {body}")
      out += entries_block([{**n, 'entries': n.get('entries') or [n.get('entry', '')]} for n in nested], v2024)
  return out


def at_first_level(m):
  '''A Flee, Mortals! companion prints numbers as "+3 plus PB": its block at proficiency bonus +2
  (its caregiver at levels 1 to 4), which the owned-creature function then follows.'''
  if not m.get('summonedScaleByPlayerLevel'): return m
  m = json.loads(json.dumps(m))
  def avg(dice, bonus):
    n, d = map(int, dice.split('d'))
    return n * (d + 1) // 2 + bonus
  def fix(v):
    if isinstance(v, str):
      v = re.sub(r'\{@hit (\d+) plus PB\}', lambda x: '{@hit ' + str(int(x.group(1)) + 2) + '}', v)
      v = re.sub(r'\{@damage (\d+d\d+) plus PB\}', lambda x: f"{avg(x.group(1), 2)} ({x.group(1)} + 2)", v)
      v = re.sub(r'\{@dc (\d+) plus PB\}', lambda x: 'DC ' + str(int(x.group(1)) + 2), v)
      v = re.sub(r'\{@damage 0d1 \+ PB\|PB\}', 'PB', v)
      v = re.sub(r'\{@damage PBd(\d+)\}', r'PBd\1', v)
      return re.sub(r'^([+-]?\d+) plus PB$', lambda x: f'{int(x.group(1)) + 2:+d}', v)
    if isinstance(v, list): return [fix(x) for x in v]
    if isinstance(v, dict): return {k: fix(x) for k, x in v.items()}
    return v
  for k in ('trait', 'action', 'bonus', 'reaction', 'save', 'skill'):
    if k in m: m[k] = fix(m[k])
  if isinstance(m.get('passive'), str): m['passive'] = int(m['passive'].split()[0]) + 2
  ac = re.match(r'(\d+) plus PB(?: \((.*)\))?', str(m['ac'][0].get('special', '')) if isinstance(m['ac'][0], dict) else '')
  if ac: m['ac'] = [{'ac': int(ac.group(1)) + 2, 'from': [ac.group(2)] if ac.group(2) else []}]
  if 'caregiver' in str(m['hp'].get('special', '')): m['hp'] = {'average': 14, 'formula': '1d8'}
  return m


def render(m, held, legendary_groups):
  m = at_first_level(m)
  v2024 = held.get('edition', '') .startswith('2024') or m['source'] in ('XMM', 'XPHB', 'XDMG')
  probs = []
  ac0 = m['ac'][0]
  ac = ac0 if isinstance(ac0, int) else ac0.get('ac')
  ac_from = '' if isinstance(ac0, int) else ', '.join(text(f, v2024) for f in ac0.get('from', []))
  hp = m['hp']
  per_player = None
  if 'average' not in hp:
    pp = re.fullmatch(r'(\d+) \(([^)]+)\) plus (\d+)(?: \([^)]+\))? per player character(?: \([^)]+\))?', str(hp.get('special', '')))
    if pp: hp, per_player = {'average': int(pp.group(1)), 'formula': pp.group(2)}, int(pp.group(3))
    elif re.fullmatch(r'\d+', str(hp.get('special', ''))): hp = {'average': int(hp['special']), 'formula': 'none'}
    else: return None, ['hit points have no dice: ' + str(hp)]
  if re.fullmatch(r'\d+d1', hp.get('formula', '')): hp = {'average': hp['average'], 'formula': 'none'}
  if 'cr' in m:
    cr = crv(m['cr'])
    pb = pb_of(cr)
  else:
    # No challenge rating: the proficiency bonus the book's own skills and saves use.
    pb = given_pb(m)
    if not pb: return None, ['the book prints no challenge rating, and its numbers show no proficiency bonus']
    cr = 'none'
  speed = []
  for k in ('walk', 'burrow', 'climb', 'fly', 'swim'):
    v = m['speed'].get(k)
    if v is None: continue
    n = v if isinstance(v, int) else v.get('number')
    cond = '' if isinstance(v, int) else ' ' + v.get('condition', '')
    if k == 'fly' and m['speed'].get('canHover'): cond = cond or ' (hover)'
    speed.append(f'{n} ft.' if k == 'walk' else f'{k} {n} ft.{cond}'.rstrip())
  stats = [f'Armor class · {ac}' + (f' ({ac_from})' if ac_from else ''), f"Hit points · {hp['average']}",
           f"Hit dice · {re.sub(r' +', ' ', hp['formula'].replace('+', ' + ').replace('-', ' - ')).strip()}",
           f'Challenge · {cr}', f"Speed · {', '.join(speed) or '0 ft.'}"]
  stats += [f'{k.capitalize()} · {m[k]}' for k in ABN]
  if cr == 'none': stats.append(f'Proficiency bonus · +{pb}')
  if per_player: stats.append(f'Hit points per player · {per_player}')
  if v2024 and 'initiative' in m:
    ini = m['initiative']
    if isinstance(ini, dict):
      iv = mod_(m['dex']) + pb * ini.get('proficiency', 0) if 'initiative' not in ini else ini['initiative']
      stats.append(f'Initiative · {iv:+d}')
    elif isinstance(ini, int):
      stats.append(f'Initiative · {ini:+d}')
  typ = m['type']
  tags = ''
  swarm = ''
  if isinstance(typ, dict):
    tg = [t if isinstance(t, str) else t.get('prefix', '') + ' ' + t.get('tag', '') for t in typ.get('tags', [])]
    tags = f" ({', '.join(x.strip() for x in tg)})" if tg else ''
    if typ.get('swarmSize'): swarm = f"swarm of {SIZE[typ['swarmSize']]} "
    typ = typ['type'] if isinstance(typ['type'], str) else ' or '.join(typ['type'].get('choose', []))
  size = SIZE[m['size'][0]]
  if swarm:
    cls = f"{size} {swarm}{typ}s{tags}, {alignment(m.get('alignment'))}"
  else:
    cls = f'{size} {typ}{tags}, {alignment(m.get("alignment"))}'
  props = []
  if m.get('skill'):
    sk = []
    for k, v in m['skill'].items():
      if k == 'other': continue
      if isinstance(v, (int, float)):
        # a rank from addSkills: 1 proficient, 2 expert
        ab = {'acrobatics': 'dex', 'animal handling': 'wis', 'arcana': 'int', 'athletics': 'str', 'deception': 'cha', 'history': 'int', 'insight': 'wis', 'intimidation': 'cha', 'investigation': 'int', 'medicine': 'wis', 'nature': 'int', 'perception': 'wis', 'performance': 'cha', 'persuasion': 'cha', 'religion': 'int', 'sleight of hand': 'dex', 'stealth': 'dex', 'survival': 'wis'}[k]
        v = f'{mod_(m[ab]) + pb * v:+d}'
      sk.append(f"{k.title()} {text(v, v2024)}")
    props.append('Skills ' + ', '.join(sk))
  for key, label in (('vulnerable', 'Damage Vulnerabilities'), ('resist', 'Damage Resistances'), ('immune', 'Damage Immunities')):
    d = defense(m.get(key), key, v2024)
    if d: props.append(f'{label} {text(d, v2024)}')
  ci = m.get('conditionImmune')
  if ci:
    props.append('Condition Immunities ' + text(', '.join(c.split('|')[0] if isinstance(c, str) else defense([c], 'conditionImmune', v2024) for c in ci), v2024))
  senses = [text(s, v2024) for s in m.get('senses') or []]
  props.append('Senses ' + ', '.join(senses + [f"passive Perception {m.get('passive', 10 + mod_(m['wis']))}"]))
  langs = m.get('languages')
  props.append('Languages ' + (text(', '.join(langs), v2024) if langs else '—'))
  gm = [{'title': 'Statistics', 'lines': stats}, {'title': 'Classification', 'lines': [cls.rstrip(', ')]},
        {'title': 'Other statistics', 'lines': ['. '.join(p.rstrip('.') for p in props) + '.']}]
  if m.get('save'):
    gm.append({'title': 'Saving throws', 'lines': [f'{k.capitalize()} {text(v, v2024)}' for k, v in m['save'].items()]})
  traits = entries_block(m.get('trait'), v2024)
  acts = entries_block(m.get('action'), v2024)
  bonus = entries_block(m.get('bonus'), v2024)
  reacts = entries_block(m.get('reaction'), v2024)
  # The Epic Actions rule is how the creature takes its turn: a trait, not one of its actions.
  traits += [a for a in acts if a.startswith('Epic Actions. ')]
  acts = [a for a in acts if not a.startswith('Epic Actions. ')]
  for sc in m.get('spellcasting') or []:
    line = spellcasting(sc, v2024)
    where = sc.get('displayAs', 'action' if v2024 else 'trait')
    {'trait': traits, 'action': acts, 'bonus': bonus, 'reaction': reacts}.get(where, traits).append(line)
  for title, xs in (('Traits', traits), ('Actions', acts), ('Bonus actions', bonus), ('Reactions', reacts)):
    if xs: gm.append({'title': title, 'lines': ['\n'.join(xs)]})
  if m.get('legendary'):
    n = m.get('legendaryActions', 3)
    head = text(m.get('legendaryHeader', []), v2024) or f'The creature can take {n} legendary actions.'
    if not re.search(r'\b(\d+|one|two|three|four|five) (?:legendary actions|uses)', head, re.I) and 'Legendary Action Uses' not in head:
      head = f'The creature can take {n} legendary actions. ' + head
    lair_n = m.get('legendaryActionsLair')
    if lair_n: head += f' ({lair_n} in lair)'
    gm.append({'title': 'Legendary actions', 'lines': [head + '\n' + '\n'.join(entries_block(m['legendary'], v2024))]})
  lg = m.get('legendaryGroup')
  if lg:
    g = legendary_groups.get((lg['name'].lower(), lg['source'].lower()))
    if g and g.get('lairActions'):
      named = [x for e in g['lairActions'] if isinstance(e, dict) and e.get('type') == 'list' for x in e.get('items', []) if isinstance(x, dict) and x.get('name')]
      if named:
        gm.append({'title': 'Lair actions', 'lines': ['\n'.join(f"{text(x['name'], v2024).rstrip('.')}. {text(x.get('entries') or x.get('entry'), v2024)}" for x in named)]})
  keep = [s for s in held['gm'] if s['title'].lower() in KEEP]
  return gm + keep, probs


def main():
  bdir, cdir, odir = sys.argv[1:4]
  index = {}
  for f in glob.glob(os.path.join(bdir, 'bestiary-*.json')) + glob.glob(os.path.join(bdir, 'hb', '*.json')):
    for m in json.load(open(f)).get('monster', []):
      index[(m['name'].lower(), m['source'].lower())] = m
  lgs = {(g['name'].lower(), g['source'].lower()): g for g in json.load(open(os.path.join(bdir, 'legendarygroups.json')))['legendaryGroup']}
  tps = {(t['name'].lower(), t['source'].lower()): t for t in json.load(open(os.path.join(bdir, 'template.json')))['monsterTemplate']}
  os.makedirs(odir, exist_ok=True)
  report = []
  used = 0
  # A printing whose references carry no bestiary link is matched by name, in the book its other
  # printings' links name.
  # Third-party books in the same format, by the catalog's label for them.
  books = {'Dungeons of Drakkenheim': {'dungeonsdrakkenheim'}, 'Monsters of Drakkenheim': {'monstersofdrakkenheim'},
           'Humblewood Campaign Setting': {'humblewoodcampaignsetting'}, 'Humblewood Tales': {'humblewoodtales'},
           'Tal’Dorei Campaign Setting Reborn': {'taldoreicampaignsettingreborn'}, "Tal'Dorei Campaign Setting Reborn": {'taldoreicampaignsettingreborn'},
           'Flee, Mortals!': {'fleemortals'}, 'Flee, Mortals! public preview': {'fmprev'}, 'Where Evil Lives': {'whereevillives'},
           'Tome of Beasts': {'tob'}, 'Tome of Beasts 2': {'tob2'}, 'Tome of Beasts 3': {'tob3'}, 'Creature Codex': {'ccodex'},
           'Tome of Beasts 1 (2023 Edition)': {'tob1-2023'}}
  for fn in ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']:
    for rec in json.load(open(os.path.join(cdir, fn + '.json'))):
      for p in rec['printings']:
        for l in [p.get('source') or ''] + [l for s in p.get('gm', []) if s['title'] in ('References', 'Printed source') for l in s['lines']]:
          mm = re.search(r'bestiary\.html#[^&\s]*_([a-z0-9-]+)\b', l, re.I)
          if mm and (p['label'].split(',')[0] in l or l.startswith(p['label'])): books.setdefault(p['label'], set()).add(mm.group(1).lower())
  for fn in ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']:
    data = json.load(open(os.path.join(cdir, fn + '.json')))
    for rec in data:
      if rec['type'] not in ('monsters', 'beasts', 'npcs'): continue
      for i, p in enumerate(rec['printings']):
        if 'gm' not in p or p.get('edition') not in FIVE_E: continue
        refs = [p.get('source') or ''] + [l for s in p['gm'] if s['title'] == 'References' for l in s['lines']]
        h = next((mm.group(1) for r in refs for mm in [re.search(r'bestiary\.html#([^&\s]+)', r)] if mm), None)
        if h:
          name, _, src = urllib.parse.unquote(h).rpartition('_')
          m = index.get((name.lower(), src.lower()))
        else:
          src_ = books.get(p['label'], set())
          m = next((index[(rec['name'].lower(), x)] for x in sorted(src_) if (rec['name'].lower(), x) in index), None)
          if not m: continue
        if not m:
          report.append(f"{p['label']} | {rec['name']}: not in the bestiary data"); continue
        m, probs = resolve(m, index, tps)
        if m is None or probs:
          report.append(f"{p['label']} | {rec['name']}: {'; '.join(probs)}"); continue
        try:
          gm, probs = render(m, p, lgs)
        except Exception as e:
          report.append(f"{p['label']} | {rec['name']}: render failed {e!r}"); continue
        if gm is None:
          report.append(f"{p['label']} | {rec['name']}: {'; '.join(probs)}"); continue
        st = {l.partition(' · ')[0]: l.partition(' · ')[2] for s in p['gm'] if s['title'] == 'Statistics' for l in s['lines']}
        new = {l.partition(' · ')[0]: l.partition(' · ')[2] for l in gm[0]['lines']}
        diff = [k for k in ('Armor class', 'Hit points', 'Challenge') if st.get(k) and re.match(r'[\d/]+', st[k]) and re.match(r'[\d/]+', st[k]).group() != re.match(r'[\d/]+', new[k]).group()]
        if diff:
          report.append(f"{p['label']} | {rec['name']}: summary disagrees on " + ', '.join(f'{k} ({st[k]} vs {new[k]})' for k in diff)); continue
        p['gm'] = gm
        p['from_bestiary'] = True
        used += 1
    json.dump(data, open(os.path.join(odir, fn + '.json'), 'w'), ensure_ascii=False)
  open(os.path.join(odir, 'bestiary-mismatch.txt'), 'w').write('\n'.join(sorted(report)) + '\n')
  print('filled', used, 'not filled', len(report), file=sys.stderr)


if __name__ == '__main__':
  main()
