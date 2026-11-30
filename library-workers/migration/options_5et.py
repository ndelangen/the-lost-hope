"""Turn variant printings the catalog still holds as text into options on their typed base creature.

A variant printing ("Amnizu · Summoner") is the base creature with a few abilities added or
swapped. The structured bestiary data prints those abilities in the base's `variant` list, each
with how it joins the block (`addAs` one ability, or `addHeadersAs` each named entry). Each one
becomes an option the DM picks; an ability named like one the base already has replaces it. The
catalog printing is then dropped: the option is how the library shows it.

    python3 -I library-workers/migration/options_5et.py <bestiary-dir>

Variants the data doesn't describe this way (a table of boons, a coven chain, changed statistics)
are printed and left alone. Run `bunx oxfmt` on the touched modules afterwards.
"""
import glob, json, os, re, sys, urllib.parse

sys.path.insert(0, os.path.dirname(__file__))
import bestiary_5et as b5  # noqa: E402
import emit  # noqa: E402
import parse5e  # noqa: E402  (reads the catalog on import only for its own main)

REPO = emit.REPO
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
MON = os.path.join(REPO, 'src/data/library/monsters')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']
TITLE = {'trait': 'Traits', 'action': 'Actions', 'bonus': 'Bonus actions', 'reaction': 'Reactions'}


def variant_abilities(v):
  '''(timing, name, entries) for each ability a variant adds.'''
  ver = v.get('_version') or {}
  if 'addAs' in ver:
    return [(ver['addAs'], b5.text(v['name'], False), v.get('entries', []))]
  if 'addHeadersAs' in ver:
    return [(ver['addHeadersAs'], b5.text(e['name'], False), e.get('entries', [])) for e in v.get('entries', [])
            if isinstance(e, dict) and e.get('name')]
  # A sidebar such as Hag Covens: its named rules (shared spellcasting, the hag eye) are traits.
  named = [e for e in v.get('entries', []) if isinstance(e, dict) and e.get('name')]
  if named and all(e.get('type') in ('spellcasting', 'entries') for e in named):
    return [('trait', b5.text(e['name'], False), [b5.spellcasting(e, False).split('. ', 1)[1]] if e.get('type') == 'spellcasting' else e.get('entries', []))
            for e in named]
  return None


def convert(base, abilities, label):
  '''The abilities as parse5e types them, on the base creature's statistics.'''
  gm = b5.render(base, {'gm': [], 'edition': '2014 fifth edition'}, {})[0]
  gm = [s for s in gm if s['title'] not in ('Traits', 'Actions', 'Bonus actions', 'Reactions', 'Legendary actions', 'Lair actions')]
  by = {}
  for timing, name, entries in abilities:
    body = b5.text(entries, False).strip()
    if body and body[-1] not in '.!?:)"”': body += '.'
    by.setdefault(TITLE[timing], []).append(f'{name.rstrip(".")}. {body}')
  gm += [{'title': t, 'lines': ['\n'.join(xs)]} for t, xs in by.items()]
  block, meta, issues = parse5e.convert({'name': base['name']}, {'gm': gm, 'label': label, 'edition': '2014 fifth edition'})
  issues = [i for i in issues if i not in ('no passive Perception',)]
  return block['abilities'], issues


def main():
  bdir = sys.argv[1]
  index = {}
  for f in glob.glob(os.path.join(bdir, 'bestiary-*.json')) + glob.glob(os.path.join(bdir, 'hb', '*.json')):
    for m in json.load(open(f)).get('monster', []):
      index[(m['name'].lower(), m['source'].lower())] = m
  tps = {(t['name'].lower(), t['source'].lower()): t for t in json.load(open(os.path.join(bdir, 'template.json')))['monsterTemplate']}
  plans = []  # (pub, key, option name, abilities, printing id)
  report = []
  for fn in FILES:
    for rec in json.load(open(os.path.join(CAT, fn + '.json'))):
      typed = [p for p in rec['printings'] if p.get('typed', {}).get('monster')]
      for p in rec['printings']:
        if not p.get('variantName') or p.get('typed'): continue
        m = re.search(r'bestiary\.html#([^&\s]+)', p.get('source') or '')
        if not m:
          report.append(f"{p['label']} | {rec['name']} · {p['variantName']}: no bestiary link"); continue
        h = urllib.parse.unquote(m.group(1))
        name, _, src = h.rpartition('_')
        vm = re.match(r'(.*) \((.*)\)$', name)
        if not vm:
          report.append(f"{p['label']} | {rec['name']} · {p['variantName']}: link names no variant"); continue
        base = index.get((vm.group(1).lower(), src.lower()))
        # The variant can live in another book's printing of the base (Out of the Abyss's
        # myconids take the Monster Manual's spore effects): any base whose variants name it.
        if not base:
          base = next((m for (n, _), m in index.items() if n == vm.group(1).lower() and any(
            (x.get('_version') or {}).get('name', '').lower() == name.lower() or vm.group(2).split(';')[-1].strip().lower() in b5.text(x.get('name', ''), False).lower()
            for x in m.get('variant') or [])), None)
        if not base:
          report.append(f"{p['label']} | {rec['name']} · {p['variantName']}: base not in the data"); continue
        base, probs = b5.resolve(base, index, tps)
        v = next((x for x in base.get('variant') or [] if (x.get('_version') or {}).get('name', '').lower() == name.lower()), None)
        # A sidebar variant has no version name: match it by the word in the link ("green hag (coven)").
        v = v or next((x for x in base.get('variant') or [] if not x.get('_version') and vm.group(2).lower().rstrip('s') in b5.text(x.get('name', ''), False).lower()), None)
        # "Coven; Death" is the Death Coven sidebar.
        v = v or next((x for x in base.get('variant') or [] if not x.get('_version') and vm.group(2).split(';')[-1].strip().lower() in b5.text(x.get('name', ''), False).lower()), None)
        abl = variant_abilities(v) if v else None
        # A table of boons (the priest of Osybus): the row named like the variant is its trait.
        if not abl:
          word = vm.group(2).lower().replace(' boon', '').strip()
          rows = [c for x in base.get('variant') or [] for e in x.get('entries', []) if isinstance(e, dict) and e.get('type') == 'table'
                  for r in e.get('rows', []) for c in r if isinstance(c, dict) and c.get('name', '').lower() == word]
          if len(rows) == 1: abl = [('trait', b5.text(rows[0]['name'], False) + ' Boon', rows[0].get('entries', []))]
        if not abl:
          report.append(f"{p['label']} | {rec['name']} · {p['variantName']}: variant isn't a list of abilities"); continue
        same = [t for t in typed if t['label'].replace('’', "'") == p['label'].replace('’', "'")] or typed
        if not same:
          report.append(f"{p['label']} | {rec['name']} · {p['variantName']}: base isn't typed"); continue
        tk = same[0]['typed']
        abilities, issues = convert(base, abl, p['label'])
        if issues:
          report.append(f"{p['label']} | {rec['name']} · {p['variantName']}: {'; '.join(issues)}"); continue
        parts = [x.strip() for x in p['variantName'].split(';')]
        # "Coven; Death" is the Death Coven.
        opt = re.sub(r'(?i) variant$', '', f'{parts[-1]} {parts[0]}' if len(parts) > 1 else parts[0])
        plans.append((tk['publication']['key'], tk['monster']['key'], opt, abilities, p['id']))
  done = set()
  for pk, key, opt, abilities, pid in plans:
    path = os.path.join(MON, pk.replace('_', '-') + '.ts')
    rows = open(path).read().split('\n')
    i = rows.index(f'    {key}: {{')
    j = next(k for k in range(i + 1, len(rows)) if rows[k] == '        abilities: [')
    o = next((k for k in range(i + 1, j) if rows[k] == '        options: ['), None)
    okey = emit.kebab(opt)
    if o is not None:
      close = next(k for k in range(o + 1, len(rows)) if rows[k] == '        ],')
      if any(rows[k].strip() == f"key: '{okey}'," or rows[k].strip() == f'key: "{okey}",' for k in range(o, close)):
        report.append(f'{pk}/{key}: already has option {okey}'); done.add(pid); continue
    # The base's own ability keys, to tell a replacement from an addition.
    base_keys = set(re.findall(r"^            key: ['\"]([a-z0-9-]+)['\"],", '\n'.join(rows[j:next(k for k in range(j + 1, len(rows)) if rows[k] == '      },')]), re.M))
    replaces = [a['key'] for a in abilities if a['key'] in base_keys]
    L = ['          {', f'            key: {emit.js(okey)},', f'            name: {emit.js(opt)},']
    # Boons of Undeath make the priest Undead rather than Humanoid.
    if opt.endswith(' Boon') and key == 'priest_of_osybus': L.append("            type: 'undead',")
    if replaces: L.append('            replaces: [' + ', '.join(emit.js(k) for k in replaces) + '],')
    L.append('            abilities: [')
    keys = set()
    for ab in abilities: L += [l.replace('refs.rules.', 'rules.') for l in emit.ability_ts(ab, keys, 14)]
    L += ['            ],', '          },']
    if o is not None:
      rows[close:close] = L
    else:
      rows[j:j] = ['        options: ['] + L + ['        ],']
    open(path, 'w').write('\n'.join(rows))
    done.add(pid)
    report.append(f'option {pk}/{key}: {opt}' + (f' (replaces {", ".join(replaces)})' if replaces else ''))
  for fn in FILES:
    path = os.path.join(CAT, fn + '.json')
    raw = open(path).read()
    data = json.loads(raw)
    n = 0
    for rec in data:
      before = len(rec['printings'])
      rec['printings'] = [p for p in rec['printings'] if p['id'] not in done]
      n += before - len(rec['printings'])
    if n:
      open(path, 'w').write(json.dumps(data, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
  for line in report: print(line)
  print('options', len(done))


if __name__ == '__main__':
  main()
