"""Add the SRD 5.2.1's tools, instruments, gaming sets, focuses, ammunition, food, mounts, vehicles,
ships and tack to the typed equipment (src/data/library/equipment/srd-5-2-1.ts).

    python3 -I library-workers/migration/equipment_gear.py <items-base.json> <items.json>

Both files are structured item data; entries of the 2024 Player's Handbook flagged as SRD 5.2.1
are the SRD 5.2.1's equipment (CC BY 4.0). Gear the module already holds under the SRD's own
"Lantern, Bullseye" form is skipped, as are single pieces of ammunition (the SRD sells bundles).
A mount's speed and carrying capacity and a ship's numbers are written as a line of text.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
import items_vom_text as vom  # noqa: E402

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PATH = os.path.join(REPO, 'src/data/library/equipment/srd-5-2-1.ts')
KIND = {'AT': ('Tool', 'Artisan’s Tools'), 'T': ('Tool', None), 'INS': ('Tool', 'Musical Instrument'),
        'GS': ('Tool', 'Gaming Set'), 'SCF': ('Adventuring Gear', 'Spellcasting Focus'), 'A': ('Ammunition', None),
        'FD': ('Food and Drink', None), 'MNT': ('Mount or Vehicle', 'Mount'), 'VEH': ('Mount or Vehicle', 'Drawn Vehicle'),
        'SHP': ('Mount or Vehicle', 'Ship'), 'AIR': ('Mount or Vehicle', 'Airship'), 'TAH': ('Tack and Harness', None)}


def js(v): return json.dumps(v, ensure_ascii=False)
def key(n): return re.sub(r'[^a-z0-9]+', '_', n.lower().replace('’', '').replace("'", '')).strip('_')
def words(n): return ' '.join(sorted(re.findall(r'[a-z0-9]+', n.lower().replace('’', "'").replace("'", ''))))


def price(cp):
  for coin, unit in (('gp', 100), ('sp', 10), ('cp', 1)):
    if cp % unit == 0: return f'{{ amount: {cp // unit}, coin: {js(coin)} }}'


def facts(x):
  out = []
  if x.get('speed'): out.append(f'Speed {x["speed"]} ft.')
  if x.get('carryingCapacity'): out.append(f'Carrying capacity {x["carryingCapacity"]} lb.')
  if x.get('vehSpeed'): out.append(f'Speed {x["vehSpeed"]} mph')
  if x.get('crew'): out.append(f'Crew {x["crew"]}')
  if x.get('capPassenger'): out.append(f'Passengers {x["capPassenger"]}')
  if x.get('capCargo'): out.append(f'Cargo {x["capCargo"]} tons')
  if x.get('vehAc'): out.append(f'AC {x["vehAc"]}')
  if x.get('vehHp'): out.append(f'HP {x["vehHp"]}' + (f' (damage threshold {x["vehDmgThresh"]})' if x.get('vehDmgThresh') else ''))
  return [' · '.join(out)] if out else []


def main():
  allx = [x for x in json.load(open(sys.argv[1]))['baseitem'] + json.load(open(sys.argv[2]))['item'] if x.get('source') == 'XPHB' and x.get('srd52')]
  src = open(PATH).read()
  names = re.findall(r"^    name: ['\"](.+?)['\"],$", src, re.M)
  have_words = {words(n) for n in names}
  have_keys = set(re.findall(r'^  ([a-z0-9_]+): \{$', src, re.M))
  add, n = [], 0
  for x in sorted(allx, key=lambda x: x['name']):
    kind = x.get('type', '').split('|')[0]
    if kind not in KIND: continue
    if kind == 'A' and not re.search(r'\(\d+\)$', x['name']): continue
    if words(x['name']) in have_words or key(x['name']) in have_keys: continue
    category, detail = KIND[kind]
    L = [f'  {key(x["name"])}: {{', f'    name: {js(x["name"].replace(chr(39), "’"))},', f'    category: {js(category)},']
    if detail: L.append(f'    detail: {js(detail)},')
    if x.get('value'): L.append(f'    price: {price(x["value"])},')
    if x.get('weight'): L.append(f'    weight: {x["weight"]},')
    paras = facts(x) + vom.paragraphs(x.get('entries', []))
    L.append('    text: [' + ''.join(f'\n      {vom.para_ts(p)},' for p in paras) + ('\n    ' if paras else '') + '],')
    L += ['    publication: refs.publications.srd_5_2_1,', '  },']
    add += L; n += 1
  src = src.rstrip('\n')
  assert src.endswith('})')
  open(PATH, 'w').write(src[:-2] + '\n'.join(add) + '\n})\n')
  print('added', n)


if __name__ == '__main__':
  main()
