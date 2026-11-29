"""Type the SRD 5.1 equipment a shop sells that the SRD 5.2.1 dropped or renamed past matching
(a hammer, a whetstone, trade goods such as cinnamon and a cow), in
src/data/library/equipment/srd-5-1.ts.

    python3 -I library-workers/migration/equipment_srd51.py <items-base.json> <items.json> <name>...

Structured item data's 2014 Player's Handbook entries flagged as SRD hold the SRD 5.1's text
(CC BY 4.0). Each named good is written with its category, price, weight and text.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
import items_vom_text as vom  # noqa: E402
import equipment_gear as gear  # noqa: E402

REPO = gear.REPO
PATH = os.path.join(REPO, 'src/data/library/equipment/srd-5-1.ts')
KIND = {**gear.KIND, 'G': ('Adventuring Gear', None), 'TG': ('Trade Good', None), 'SCF': ('Adventuring Gear', 'Spellcasting Focus')}


def main():
  allx = [x for x in json.load(open(sys.argv[1]))['baseitem'] + json.load(open(sys.argv[2]))['item'] if x.get('source') == 'PHB' and x.get('srd')]
  by = {gear.words(re.sub(r'\([^)]*\)', '', x['name'])): x for x in allx}
  out = []
  for name in sys.argv[3:]:
    x = by.get(gear.words(re.sub(r'\([^)]*\)', '', name)))
    if not x: print('not in the SRD 5.1:', name); continue
    category, detail = KIND[x['type'].split('|')[0]]
    L = [f'  {gear.key(x["name"])}: {{', f'    name: {gear.js(x["name"].replace(chr(39), "’"))},', f'    category: {gear.js(category)},']
    if detail: L.append(f'    detail: {gear.js(detail)},')
    if x.get('value'): L.append(f'    price: {gear.price(x["value"])},')
    if x.get('weight'): L.append(f'    weight: {x["weight"]},')
    paras = gear.facts(x) + vom.paragraphs(x.get('entries', []))
    L.append('    text: [' + ''.join(f'\n      {vom.para_ts(p)},' for p in paras) + ('\n    ' if paras else '') + '],')
    L += ['    publication: refs.publications.srd_5_1,', '  },']
    out += L
  head = ["import { refs } from '#/data/generated/library-refs.ts'", "import { refs as campaignRefs } from '#/data/generated/refs.ts'",
          "import { createEquipment } from '#/definitions/library.ts'", '', 'const { rules } = campaignRefs', '',
          '/** Equipment of the System Reference Document 5.1 (CC BY 4.0) that shops sell and the SRD 5.2.1 no longer has. */',
          'export default createEquipment({']
  text = '\n'.join(head + out + ['})', ''])
  if 'rules.' not in '\n'.join(out):
    text = text.replace("import { refs as campaignRefs } from '#/data/generated/refs.ts'\n", '').replace('const { rules } = campaignRefs\n\n', '')
  open(PATH, 'w').write(text)
  idx = os.path.join(REPO, 'src/data/library/equipment/_index.ts')
  s = open(idx).read()
  if 'srd_5_1' not in s:
    s = s.replace("import srd_5_2_1 from './srd-5-2-1.ts'", "import srd_5_1 from './srd-5-1.ts'\nimport srd_5_2_1 from './srd-5-2-1.ts'").replace('[srd_5_2_1,', '[srd_5_1, srd_5_2_1,')
    open(idx, 'w').write(s)
  print('typed', sum(1 for l in out if re.match(r'^  [a-z0-9_]+: \{$', l)))


if __name__ == '__main__':
  main()
