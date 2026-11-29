"""Type the last shop goods no SRD holds (gemstones, Wildemount's herbs, a moorbounder, spiked
armor, a monster hunter's pack) as the campaign's own shop goods in
src/data/library/equipment/the-lost-hope.ts: the shop's name, price and one-line summary (our
own words), a category from its kind. Its Shop stock printing then points at the entry.

    python3 -I library-workers/migration/equipment_shop_rest.py <name>...
"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAT = os.path.join(REPO, 'src/lib/published-library-catalog/entries.json')
OUT = os.path.join(REPO, 'src/data/library/equipment/the-lost-hope.ts')
PRICE = re.compile(r'^([\d,]+(?:\.\d+)?)\s*(cp|sp|ep|gp|pp)\b(\s*\(estimate\))?', re.I)
# Spiked armor's numbers, as Sword Coast Adventurer's Guide prints them.
ARMOR = {'Spiked armor': "{ kind: 'medium', ac: 14, dexterity: 'max 2', stealthDisadvantage: true }"}


def js(v): return json.dumps(v, ensure_ascii=False)
def key(n): return re.sub(r'[^a-z0-9]+', '_', n.lower().replace('’', '').replace("'", '')).strip('_')


def category(r):
  if r['group'] == 'Gem merchant' or r['name'] in ('Black pearl', 'Diamond'): return 'Trade Good', 'Gemstone'
  if r['group'] == 'Stables': return 'Mount or Vehicle', 'Mount'
  if r['name'] in ARMOR: return 'Armor', 'Medium Armor'
  return 'Adventuring Gear', None


def main():
  want = set(sys.argv[1:])
  raw = open(CAT).read()
  cat = json.loads(raw)
  src = open(OUT).read()
  have = set(re.findall(r'^  ([a-z0-9_]+): \{$', src, re.M))
  add, linked = [], []
  for r in cat:
    if r['type'] != 'items' or r['name'] not in want: continue
    k = key(r['name'])
    if k in have: print('exists', k); continue
    c, detail = category(r)
    L = [f'  {k}: {{', f'    name: {js(r["name"])},', f'    category: {js(c)},']
    if detail: L.append(f'    detail: {js(detail)},')
    m = PRICE.match(r.get('price') or '')
    if m:
      L.append(f'    price: {{ amount: {float(m.group(1).replace(",", "")):g}, coin: {js(m.group(2).lower())} }},')
      if m.group(3): L.append('    priceEstimated: true,')
    if r['name'] in ARMOR: L.append(f'    armor: {ARMOR[r["name"]]},')
    L.append(f'    text: [[{js(r["summary"])}]],' if r.get('summary') else '    text: [],')
    L += ['    publication: refs.publications.the_lost_hope,', '  },']
    add += L
    p = next(p for p in r['printings'] if p['label'] == 'Shop stock')
    p.pop('gm', None)
    p['typed'] = {'equipment': {'ref': 'equipment', 'key': k}, 'publication': {'ref': 'publication', 'key': 'the_lost_hope'}}
    linked.append((r['group'], k))
  src = src.rstrip('\n')
  assert src.endswith('})')
  open(OUT, 'w').write(src[:-2] + '\n'.join(add) + '\n})\n')
  open(CAT, 'w').write(json.dumps(cat, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
  json.dump(linked, sys.stdout)


if __name__ == '__main__':
  main()
