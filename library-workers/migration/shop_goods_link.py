"""Point untyped shop goods at the typed equipment or magic item of the same name.

    python3 -I library-workers/migration/shop_goods_link.py <typed-items.json>

<typed-items.json> lists the typed equipment and magic items ({equipment, magic}: [{key, name,
pub}]). A shop good ("Battleaxe", "Half plate", "Arrows (20)") matches by name without a
parenthetical count or container, and with or without a trailing "armor"; SRD 5.2.1 entries win.
Its SRD 5.2.1 printing, or else its "Shop stock" printing, gets a `typed` ref, and the good joins
its shop's assortment in src/data/library/shop-assortments.ts. Goods with no match are printed.
"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAT = os.path.join(REPO, 'src/lib/published-library-catalog/entries.json')
ASSORT = os.path.join(REPO, 'src/data/library/shop-assortments.ts')


def norm(n):
  # Words in any order, so "Bullseye lantern" matches the SRD's "Lantern, Bullseye".
  n = re.sub(r'\([^)]*\)', '', n.lower().replace('’', "'").replace("'", ''))
  return ' '.join(sorted(re.findall(r'[a-z0-9]+', n)))


def variants(n):
  words = norm(n).split()
  out = [words, words + ['armor'], [w for w in words if w != 'armor']]
  out += [[w[:-1] if w.endswith('s') else w for w in v] for v in list(out)]
  return [' '.join(sorted(v)) for v in out]


# Shop names the books print differently: the shop's name, then the typed entry's key.
ALIASES = {
  'Animal feed (one day)': 'feed_per_day', 'Balance scales': 'merchants_scale', 'Belt pouch': 'pouch',
  'Blank spellbook': 'spellbook', 'Brewing supplies': 'brewers_supplies', 'Carpentry tools': 'carpenters_tools',
  'Cartography tools': 'cartographers_tools', 'Climbing kit': 'climbers_kit', 'Common robes': 'robe',
  'Cooking utensils': 'cooks_utensils', 'Costume clothes': 'costume', 'Covered wagon': 'wagon',
  'Crossbow bolts (20)': 'bolts_20', 'Blowgun needles (50)': 'needles_50', 'Dice': 'dice_set', 'Dip pen': 'ink_pen',
  'Empty flask': 'flask', 'Empty vial': 'vial', 'Handcart': 'cart', 'Hunting net': 'net', 'Lamp oil (flask)': 'oil',
  'Live chicken': 'chicken', 'Live sheep': 'sheep', 'Local map': 'map', 'Map case': 'case_map_or_scroll',
  'Oil lamp': 'lamp', 'Padlock': 'lock', 'Parchment sheet': 'parchment', 'Perfume vial': 'perfume',
  'Trail rations (one day)': 'rations', 'Steel mirror': 'mirror', 'Two-person tent': 'tent',
  'Silk Rope (50 feet)': 'rope', 'Wooden abacus': 'abacus', 'Wand of Detect Magic': 'wand_of_magic_detection',
}


def main():
  typed = json.load(open(sys.argv[1]))
  index = {}
  for kind, ref in (('magic', 'magicItems'), ('equipment', 'equipment')):
    for e in typed[kind]:
      cur = index.get(norm(e['name']))
      # SRD 5.2.1 wins over the campaign's own and older books.
      if not cur or e['pub'] == 'srd_5_2_1':
        index[norm(e['name'])] = (ref, e['key'], e['pub'])
  by_key = {}
  for kind, ref in (('magic', 'magicItems'), ('equipment', 'equipment')):
    for e in typed[kind]:
      if e['key'] not in by_key or e['pub'] == 'srd_5_2_1': by_key[e['key']] = (ref, e['key'], e['pub'])
  raw = open(CAT).read()
  cat = json.loads(raw)
  assort_src = open(ASSORT).read()
  added = {}
  missing = []
  for r in cat:
    if r['type'] != 'items' or not any(p['label'] == 'Shop stock' for p in r['printings']): continue
    if any(p.get('typed') for p in r['printings']): continue
    hit = by_key.get(ALIASES[r['name']]) if r['name'] in ALIASES else next((index[v] for v in variants(r['name']) if v in index), None)
    if not hit:
      missing.append(f"{r['group']} | {r['name']}"); continue
    ref, key, pub = hit
    p = next((p for p in r['printings'] if p['id'] == pub.replace('_', '-')), None) or next(p for p in r['printings'] if p['label'] == 'Shop stock')
    for k in ('gm', 'player'): p.pop(k, None)
    p['typed'] = {ref[:-1] if ref == 'magicItems' else ref: {'ref': 'magicItem' if ref == 'magicItems' else 'equipment', 'key': key}, 'publication': {'ref': 'publication', 'key': pub}}
    shop = re.sub(r'[^a-z0-9]+', '-', r['group'].lower()).strip('-')
    added.setdefault(shop, set()).add(f'refs.{ref}.{key}')
  for shop, refs_ in added.items():
    m = re.search(r'\n  (?:' + re.escape(shop) + r"|'" + re.escape(shop) + r"'): \[\n((?:    .*\n)*?)  \],", assort_src)
    if not m:
      print('no assortment for', shop); continue
    lines = {l.strip().rstrip(',') for l in m.group(1).splitlines() if l.strip()}
    lines |= refs_
    body = ''.join(f'    {l},\n' for l in sorted(lines, key=lambda l: l.split('.')[-1]))
    assort_src = assort_src[:m.start(1)] + body + assort_src[m.end(1):]
  open(ASSORT, 'w').write(assort_src)
  open(CAT, 'w').write(json.dumps(cat, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
  print('linked', sum(len(v) for v in added.values()))
  for m in missing: print('no typed entry:', m)


if __name__ == '__main__':
  main()
