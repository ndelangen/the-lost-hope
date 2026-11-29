"""Add the SRD 5.2.1's weapons and armor to the typed equipment, with their numbers as fields.

    python3 -I library-workers/migration/equipment_weapons.py <items-base.json>

<items-base.json> is structured base-item data; the 2024 Player's Handbook printings flagged as
SRD 5.2.1 are the weapon and armor tables of the SRD 5.2.1 (CC BY 4.0). Each becomes an entry of
src/data/library/equipment/srd-5-2-1.ts: category, detail ("Martial Melee Weapon"), price,
weight, and a `weapon` or `armor` block with damage, properties and mastery, or AC, Dexterity,
Strength and Stealth. An entry the module already has is left alone.
"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PATH = os.path.join(REPO, 'src/data/library/equipment/srd-5-2-1.ts')
DAMAGE = {'S': 'slashing', 'P': 'piercing', 'B': 'bludgeoning'}
PROPERTY = {'A': 'ammunition', 'F': 'finesse', 'H': 'heavy', 'L': 'light', 'LD': 'loading', 'R': 'reach',
            'T': 'thrown', '2H': 'two_handed', 'V': 'versatile'}
ARMOR = {'LA': ('light', 'Light Armor', 'full'), 'MA': ('medium', 'Medium Armor', 'max 2'),
         'HA': ('heavy', 'Heavy Armor', 'none'), 'S': ('shield', 'Shield', 'none')}


def js(v): return json.dumps(v, ensure_ascii=False)
def key(n): return re.sub(r'[^a-z0-9]+', '_', n.lower().replace('’', '').replace("'", '')).strip('_')


def price(cp):
  for coin, unit in (('gp', 100), ('sp', 10), ('cp', 1)):
    if cp % unit == 0: return f'{{ amount: {cp // unit}, coin: {js(coin)} }}'


def entry(x):
  kind = x['type'].split('|')[0]
  L = [f'  {key(x["name"])}: {{', f'    name: {js(x["name"])},']
  if kind in ARMOR:
    a_kind, detail, dex = ARMOR[kind]
    L += ["    category: 'Armor',", f'    detail: {js(detail)},']
  else:
    detail = f'{x["weaponCategory"].capitalize()} {"Melee" if kind == "M" else "Ranged"} Weapon'
    L += ["    category: 'Weapon',", f'    detail: {js(detail)},']
  if x.get('value'): L.append(f'    price: {price(x["value"])},')
  if x.get('weight'): L.append(f'    weight: {x["weight"]},')
  if kind in ARMOR:
    parts = [f'kind: {js(a_kind)}', f'ac: {x["ac"]}', f'dexterity: {js(dex)}']
    if x.get('strength'): parts.append(f'strength: {int(x["strength"])}')
    if x.get('stealth'): parts.append('stealthDisadvantage: true')
    L.append('    armor: { ' + ', '.join(parts) + ' },')
  else:
    # A property with a note (the lance is Two-Handed "unless mounted") keeps the note as text.
    props = [PROPERTY[(p['uid'] if isinstance(p, dict) else p).split('|')[0]] for p in x.get('property', [])]
    notes = [f"{PROPERTY[p['uid'].split('|')[0]].replace('_', '-').title()} {p['note']}." for p in x.get('property', []) if isinstance(p, dict)]
    parts = [f'kind: {js(x["weaponCategory"])}', f'attack: {js("melee" if kind == "M" else "ranged")}',
             f'damage: {{ dice: {js(x["dmg1"])}, type: rules.{DAMAGE[x["dmgType"]]} }}']
    if x.get('dmg2'): parts.append(f'versatile: {js(x["dmg2"])}')
    if x.get('range'):
      a, b = x['range'].split('/')
      parts.append(f'range: [{a}, {b}]')
    parts.append('properties: [' + ', '.join('rules.' + p for p in props) + ']')
    if x.get('mastery'): parts.append('mastery: rules.' + x['mastery'][0].split('|')[0].lower())
    L.append('    weapon: { ' + ', '.join(parts) + ' },')
  notes = locals().get('notes') or []
  L += ['    text: [' + ', '.join('[' + js(n) + ']' for n in notes) + '],', '    publication: refs.publications.srd_5_2_1,', '  },']
  return L


def main():
  base = json.load(open(sys.argv[1]))['baseitem']
  items = [x for x in base if x['source'] == 'XPHB' and x.get('srd52') and x['type'].split('|')[0] in ('M', 'R', 'LA', 'MA', 'HA', 'S')]
  src = open(PATH).read()
  have = set(re.findall(r'^  ([a-z0-9_]+): \{$', src, re.M))
  add = []
  for x in sorted(items, key=lambda x: x['name']):
    if key(x['name']) in have: print('exists', key(x['name'])); continue
    add += entry(x)
  src = src.rstrip('\n')
  assert src.endswith('})')
  open(PATH, 'w').write(src[:-2] + '\n'.join(add) + '\n})\n')
  print('added', sum(1 for l in add if re.match(r'^  [a-z0-9_]+: \{$', l)))


if __name__ == '__main__':
  main()
