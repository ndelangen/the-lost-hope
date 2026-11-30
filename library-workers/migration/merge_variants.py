"""Fold duplicate and variant creature entries of the catalog into one creature.

    python3 -I library-workers/migration/merge_variants.py [--dry]

A creature the catalog lists more than once becomes one entry with every printing:
- the same name twice (a copy with a hash-suffixed slug, or a soft hyphen in the name),
- "Base (Variant)", "Reduced-Threat Base" and "Base: Variant" when "Base" has an entry: the
  printings join Base with that variant name, which the page shows on the printing's tab,
- "Base (MCDM)": Flee, Mortals!'s own take on Base, joining it as that book's printing.
- a creature printed only as another creature with changes ("Base creature: Archmage"):
  it joins that creature, named on its printing's tab.
Each moved printing keeps its own art, or takes the entry's. Links to a folded entry's page
in other entries' text point at the entry it joined. Prints what it folds.
"""
import json, os, re, sys, collections

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']


def clean(name):
  """A name's words only: "Cultist, Fanatic", "Cultist Fanatic" and a soft-hyphenated name match."""
  name = name.replace('\u00ad', '').replace('\u2019', '').replace("'", '')
  return ' '.join(re.findall(r'[a-z0-9]+', name.lower()))


def split_variant(name):
  '''(base name, variant name or None, is a book's own take), or None when it names no variant.'''
  m = re.match(r'^(.*?)\s*\((MCDM)\)$', name)
  if m: return m.group(1), None, True
  m = re.match(r'^(.*?)\s*\((.+)\)$', name)
  # "Polearm Variant" is the Polearm variant; a bare "variant" stays "Variant".
  if m: return m.group(1), (re.sub(r'(?i)\s*variant$', '', m.group(2)) or 'Variant'), False
  m = re.match(r'^Reduced-Threat (.+)$', name, re.I)
  if m: return m.group(1), 'Reduced threat', False
  m = re.match(r'^([^:]+):\s*(.+)$', name)
  if m: return m.group(1), m.group(2), False
  return None


def main():
  dry = '--dry' in sys.argv
  data = {f: json.load(open(os.path.join(CAT, f + '.json'))) for f in FILES}
  raws = {f: open(os.path.join(CAT, f + '.json')).read() for f in FILES}
  mons = [(f, r) for f in FILES for r in data[f] if r['type'] == 'monsters']
  by_name = collections.defaultdict(list)
  for f, r in mons: by_name[clean(r['name'])].append((f, r))
  folds = []  # (target record, source record, variant name)
  # Copies under the same name: the entry without a hash suffix, else the one with most printings, keeps it.
  for name, group in by_name.items():
    if len(group) < 2: continue
    group.sort(key=lambda fr: (bool(re.search(r'-[0-9a-f]{8}$', fr[1]['slug'])), -len(fr[1]['printings'])))
    for f, r in group[1:]: folds.append((group[0][1], r, None))
  folded = {id(src) for _, src, _ in folds}
  for f, r in mons:
    if id(r) in folded: continue
    sv = split_variant(r['name'])
    if not sv: continue
    base, variant, _ = sv
    target = by_name.get(clean(base))
    # "Luca Barbu (Commoner)": a named NPC who uses another creature's statistics joins that
    # creature, named on its printing's tab.
    pm = re.match(r'^(.*?)\s*\((.+)\)$', r['name'])
    # A demonic cambion of Baphomet is not Baphomet.
    if not target and pm and by_name.get(clean(pm.group(2))) and not pm.group(1).startswith('Demonic Cambion'):
      target, variant = by_name[clean(pm.group(2))], pm.group(1)
    if not target: continue
    t = target[0][1]
    if t is r or id(t) in folded: continue
    folds.append((t, r, variant))
    folded.add(id(r))
  # A creature the book builds on another ("Base creature: Archmage", with a template such as
  # Drow) and that has no stat block of its own joins that creature, named on its printing's tab.
  for f, r in mons:
    if id(r) in folded or any(p.get('typed') for p in r['printings']): continue
    bases = [l for p in r['printings'] for s in p.get('gm', []) if s['title'] in ('Base creature', 'Base profile', 'Base profiles') for l in s['lines']]
    if not bases or any(p.get('variantName') for p in r['printings']): continue
    target = by_name.get(clean(bases[0]))
    if not target or target[0][1] is r or id(target[0][1]) in folded: continue
    base_name = target[0][1]['name']
    # "Android Aerialist" is the Android's Aerialist; "Vizeran DeVir" keeps his name.
    variant = r['name'][len(base_name):].strip(' :,') if clean(r['name']).startswith(clean(base_name) + ' ') else r['name']
    folds.append((target[0][1], r, variant))
    folded.add(id(r))
  moved = 0
  links = {}
  for t, src, variant in folds:
    ids = {p['id'] for p in t['printings']}
    for p in src['printings']:
      p = dict(p)
      if variant:
        p['variantName'] = variant if not p.get('variantName') or p['variantName'].lower() in variant.lower() else f"{variant}; {p['variantName']}"
      if not p.get('art') and src.get('art'): p['art'] = src['art']
      if p['id'] in ids: p['id'] = f"{p['id']}-{src['slug']}"
      ids.add(p['id'])
      t['printings'].append(p)
      moved += 1
    if not t.get('art') and src.get('art'): t['art'] = src['art']
    # The entry keeps the cleaner spelling of a name printed with a soft hyphen.
    t['name'] = t['name'].replace('\u00ad', '').replace('\u2010', '-')
    links[src['slug']] = t['slug']
    print(f"{src['name']} -> {t['name']}" + (f' · {variant}' if variant else ''))
  for f in FILES:
    data[f] = [r for r in data[f] if not (r['type'] == 'monsters' and r['slug'] in links and any(r is s for _, s, _ in folds))]
  print('folded', len(folds), 'entries,', moved, 'printings')
  if dry: return
  for f in FILES:
    text = json.dumps(data[f], indent=2, ensure_ascii=False) + ('\n' if raws[f].endswith('\n') else '')
    # Links to a folded entry's page point at the entry it joined.
    text = re.sub(r'/library/monsters/([a-z0-9-]+)(?=["?#)\s/])', lambda m: '/library/monsters/' + links.get(m.group(1), m.group(1)), text)
    open(os.path.join(CAT, f + '.json'), 'w').write(text)


if __name__ == '__main__':
  main()
