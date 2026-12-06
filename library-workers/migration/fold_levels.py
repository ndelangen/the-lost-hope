"""Fold the catalog's level and tier groups into one creature with a variant per level or tier.

    python3 -I library-workers/migration/fold_levels.py [--dry]

"Enna Galakiir (Levels 1-4)", "(Levels 5-8)" and "(Levels 9-11)", or "Ayo Jabe (Tier 1)" to
"(Tier 3)", become one entry named "Enna Galakiir" whose printings are tabbed by level or tier.
The entry keeps the lowest one's picture; the others' pictures go. Links to a folded entry's page
point at the new one. Run `bunx oxfmt src/lib/published-library-catalog` afterwards.
"""
import collections, json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']
LEVEL = re.compile(r'^(.+?) \(((?:Levels (\d+)-\d+)|(?:Tier (\d+)))\)$')


def slugify(name):
  return re.sub(r'[^a-z0-9]+', '-', name.lower().replace('’', '').replace("'", '')).strip('-')


def main():
  dry = '--dry' in sys.argv
  data = {f: json.load(open(os.path.join(CAT, f + '.json'))) for f in FILES}
  slugs = {r['slug'] for f in FILES for r in data[f]}
  groups = collections.defaultdict(list)
  for f in FILES:
    for r in data[f]:
      m = LEVEL.match(r['name'])
      if r['type'] == 'monsters' and m:
        groups[m.group(1)].append((int(m.group(3) or m.group(4)), m.group(2), f, r))
  links, gone = {}, set()
  for base, members in sorted(groups.items()):
    if len(members) < 2: continue
    members.sort(key=lambda x: x[0])
    _, first_variant, f, target = members[0]
    slug = slugify(base)
    if slug in slugs: raise SystemExit(f'{base}: an entry {slug} exists already')
    links[target['slug']] = slug
    target['slug'], target['name'] = slug, base
    for p in target['printings']: p['variantName'] = first_variant
    for _, variant, _, src in members[1:]:
      for p in src['printings']:
        p = dict(p, variantName=variant)
        p.pop('art', None)
        target['printings'].append(p)
      links[src['slug']] = slug
      gone.add(id(src))
    print(base, '·', ', '.join(v for _, v, _, _ in members))
  print('folded', len(links) - len([g for g in groups.values() if len(g) > 1]), 'entries into', len([g for g in groups.values() if len(g) > 1]))
  if dry: return
  for f in FILES:
    raw = open(os.path.join(CAT, f + '.json')).read()
    rows = [r for r in data[f] if id(r) not in gone]
    text = json.dumps(rows, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else '')
    text = re.sub(r'/library/monsters/([a-z0-9-]+)(?=["?#)\s/])', lambda m: '/library/monsters/' + links.get(m.group(1), m.group(1)), text)
    open(os.path.join(CAT, f + '.json'), 'w').write(text)


if __name__ == '__main__':
  main()
