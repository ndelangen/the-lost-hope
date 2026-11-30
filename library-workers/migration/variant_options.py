"""Turn a book's typed variant of a creature into an option on that book's creature.

    python3 -I library-workers/migration/variant_options.py <pairs.json>

<pairs.json> lists, per catalog entry, a typed variant printing and the same book's typed base
printing ({slug, pub, base, variant, name, printing, sameLegendary, diff}: `diff` names the
statistics that differ). When the variant changes only abilities, and at most adds speeds,
damage resistances or immunities, condition immunities or a size, it becomes an option of the
base: abilities it adds or prints differently, and `replaces` for the base's abilities it
changes or drops. Options of one base that change the same ability are forms, of which the DM
picks one. The variant's own typed creature and its catalog printing are then removed.
"""
import json, os, re, sys, collections

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MON = os.path.join(REPO, 'src/data/library/monsters')
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']
ADDS = {'speed', 'damageResistances', 'damageImmunities', 'conditionImmunities', 'size'}


def entry_span(rows, key):
  i = rows.index(f'    {key}: {{')
  j = next(k for k in range(i + 1, len(rows)) if rows[k] == '    },')
  return i, j


def items(rows, start, indent):
  '''Top-level objects of the array whose opening line is rows[start], as (key, text, lines).'''
  pad = ' ' * indent
  out, k = [], start + 1
  while rows[k] != ' ' * (indent - 2) + '],':
    if rows[k] == pad + '{':
      e = next(m for m in range(k + 1, len(rows)) if rows[m] == pad + '},')
      block = rows[k:e + 1]
      key = next(re.match(r"^\s+key: ['\"]([a-z0-9-]+)['\"],", l).group(1) for l in block if l.startswith(pad + '  key: '))
      out.append((key, '\n'.join(block), block))
      k = e + 1
    else:
      k += 1
  return out


def field(rows, i, j, name, indent=8):
  '''The lines of one `name: …` field of a stats block, or None.'''
  pad = ' ' * indent
  for k in range(i, j):
    if rows[k].startswith(pad + name + ':'):
      if rows[k].rstrip().endswith((',',)) and not rows[k].rstrip().endswith(('[', '{')): return rows[k:k + 1]
      e = next(m for m in range(k + 1, j) if rows[m] in (pad + '},', pad + '],'))
      return rows[k:e + 1]
  return None


def main():
  pairs = json.load(open(sys.argv[1]))
  plans = collections.defaultdict(list)
  report = []
  for p in pairs:
    if not p['sameLegendary'] or not set(p['diff']) <= ADDS:
      report.append(f"keep {p['pub']}/{p['variant']}: differs in {', '.join(p['diff']) or 'legendary actions'}"); continue
    plans[(p['pub'], p['base'])].append(p)
  removed_printings = set()
  removed_keys = set()
  for (pub, base), variants in plans.items():
    path = os.path.join(MON, pub.replace('_', '-') + '.ts')
    rows = open(path).read().split('\n')
    bi, bj = entry_span(rows, base)
    babil = next(k for k in range(bi, bj) if rows[k] == '        abilities: [')
    base_items = {key: text for key, text, _ in items(rows, babil, 10)}
    # Options the base already has, by key and by the abilities they add.
    existing = {}
    eo = next((k for k in range(bi, babil) if rows[k] == '        options: ['), None)
    if eo is not None:
      for okey_, otext, _ in items(rows, eo, 10):
        existing[okey_] = set(re.findall(r"^                key: ['\"]([a-z0-9-]+)['\"],", otext, re.M))
    options = []
    duplicates = []
    for v in variants:
      okey = re.sub(r'[^a-z0-9]+', '-', v['name'].lower()).strip('-')
      if okey in existing:
        # The base already has this option: the variant is a copy of it.
        duplicates.append(v); report.append(f"already an option {pub}/{base}: {v['name']}"); continue
      vi, vj = entry_span(rows, v['variant'])
      vabil = next((k for k in range(vi, vj) if rows[k] == '        abilities: ['), None)
      vitems = items(rows, vabil, 10) if vabil else []
      vkeys = {key for key, _, _ in vitems}
      add = [(key, block) for key, text, block in vitems if base_items.get(key) != text]
      replaces = [key for key, _ in add if key in base_items] + [key for key in base_items if key not in vkeys]
      if not add and not replaces and not v['diff']:
        report.append(f"same as base {pub}/{v['variant']}"); options.append((v, [], [], [])); continue
      extra = []
      for name in v['diff']:
        f = field(rows, vi, vj, name)
        if f is None: continue
        if name in ('damageResistances', 'damageImmunities', 'conditionImmunities'):
          bf = field(rows, bi, bj, name) or []
          have = set(re.findall(r'rules\.[a-z_]+', ' '.join(bf)))
          new = [r for r in re.findall(r'rules\.[a-z_]+', ' '.join(f)) if r not in have]
          if len(new) != len(set(re.findall(r'rules\.[a-z_]+', ' '.join(f)))) - len(have & set(re.findall(r'rules\.[a-z_]+', ' '.join(f)))) or not new:
            pass
          extra.append(f'{name}: [' + ', '.join(new) + '],')
        elif name == 'speed':
          bs = dict(re.findall(r'(\w+): (\d+)', ' '.join(field(rows, bi, bj, 'speed') or [])))
          vs = dict(re.findall(r'(\w+): (\d+)', ' '.join(f)))
          more = {k: x for k, x in vs.items() if bs.get(k) != x}
          extra.append('speed: { ' + ', '.join(f'{k}: {x}' for k, x in more.items()) + ' },')
        elif name == 'size':
          extra.append(f[0].strip())
      if any(set(a for a, _ in add) <= keys or (v['name'] == 'Variant' and keys <= set(a for a, _ in add)) for keys in existing.values() if keys):
        duplicates.append(v); report.append(f"covered by an option {pub}/{base}: {v['name']}"); continue
      options.append((v, add, replaces, extra))
    # Several variants of one creature (colours, patrons, forms) are forms: the DM picks one.
    counts = collections.Counter(k for _, add, rep, _ in options for k in set([a for a, _ in add] + rep))
    sibling_forms = len(options) > 1
    L = []
    for v, add, replaces, extra in options:
      okey = re.sub(r'[^a-z0-9]+', '-', v['name'].lower()).strip('-')
      form = sibling_forms or any(counts[k] > 1 for k in set([a for a, _ in add] + replaces)) or 'form' in v['name'].lower()
      L += ['          {', f'            key: {json.dumps(okey)},', f'            name: {json.dumps(v["name"], ensure_ascii=False)},']
      if form: L.append('            form: true,')
      L += ['            ' + x for x in extra]
      if replaces: L.append('            replaces: [' + ', '.join(json.dumps(k) for k in replaces) + '],')
      L.append('            abilities: [')
      for _, block in add: L += ['    ' + l for l in block]
      L += ['            ],', '          },']
      removed_printings.add((v['slug'], v['printing']))
      report.append(f"option {pub}/{base}: {v['name']}" + (' (form)' if form else ''))
    for v in duplicates: removed_printings.add((v['slug'], v['printing']))
    o = next((k for k in range(bi, babil) if rows[k] == '        options: ['), None)
    if not L: o = -1
    if o == -1: pass
    elif o is not None:
      close = next(k for k in range(o + 1, bj) if rows[k] == '        ],')
      rows[close:close] = L
    else:
      rows[babil:babil] = ['        options: ['] + L + ['        ],']
    # The variants' own creatures go: their option holds them.
    for v in [o_[0] for o_ in options] + duplicates:
      removed_keys.add((v['slug'], v['variant']))
      vi, vj = entry_span(rows, v['variant'])
      del rows[vi:vj + 1]
    open(path, 'w').write('\n'.join(rows))
  for fn in FILES:
    path = os.path.join(CAT, fn + '.json')
    raw = open(path).read()
    data = json.loads(raw)
    n = 0
    for r in data:
      before = len(r['printings'])
      # Its reprints' variant printings pointed at the same creature: they go with it.
      gone = {(r['slug'], k) for (slug, k) in removed_keys if slug == r['slug']}
      r['printings'] = [p for p in r['printings'] if not p.get('variantName') or ((r['slug'], p['id']) not in removed_printings
                        and (r['slug'], p.get('typed', {}).get('monster', {}).get('key')) not in gone)]
      n += before - len(r['printings'])
    if n: open(path, 'w').write(json.dumps(data, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
  for line in report: print(line)
  print('options', len(removed_printings))


if __name__ == '__main__':
  main()
