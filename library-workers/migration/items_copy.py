"""Type magic items a book prints as a changed copy of another of its items.

World of Warcraft: Icecrown Citadel's greater ashen bands and Arcana Unleashed's evolved items
("Chattering Staff of Skulls" is the Ominous Staff of Skulls with one more property) are written
in the structured item data as a copy of their base item with changes. This resolves each copy,
takes category, detail and attunement from the base's typed entry, and adds the item to its
publication's module and the catalog (with a one-line summary from <summaries.json>).

    python3 -I library-workers/migration/items_copy.py <items.json> <summaries.json> <name>...
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
import bestiary_5et as b5  # noqa: E402
import items_vom_text as vom  # noqa: E402

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(REPO, 'src/data/library/magic-items')
CAT = os.path.join(REPO, 'src/lib/published-library-catalog/entries.json')
PUBS = {'icc': 'world_of_warcraft_icecrown_citadel', 'au': 'arcana_unleashed'}
RARITY = {'common', 'uncommon', 'rare', 'very rare', 'legendary', 'artifact'}


def js(v): return json.dumps(v, ensure_ascii=False)
def item_key(n): return re.sub(r'[^a-z0-9]+', '_', n.lower().replace('’', '').replace("'", '')).strip('_')


def resolve(it, index):
  if '_copy' not in it: return it
  c = it['_copy']
  base = resolve(index[(c['name'].lower(), c['source'].lower())], index)
  out = json.loads(json.dumps(base))
  for k, v in it.items():
    if k != '_copy': out[k] = v
  for prop, mods in (c.get('_mod') or {}).items():
    for mod in mods if isinstance(mods, list) else [mods]:
      if not b5.apply_mod(out, prop, mod): raise ValueError(f'mod {prop} {mod}')
  out['_base'] = c['name']
  return out


def main():
  items_json, summaries, *names = sys.argv[1:]
  summaries = json.load(open(summaries))
  index = {(i['name'].lower(), i['source'].lower()): i for i in json.load(open(items_json))['item']}
  by_name = {}
  for (n, s), i in index.items():
    if s in PUBS: by_name[n] = i
  cat_raw = open(CAT).read()
  cat = json.loads(cat_raw)
  have = {r['slug'] for r in cat}
  edits = {}
  for name in names:
    it = by_name[name.lower()]
    r = resolve(it, index)
    pk = PUBS[it['source'].lower()]
    path = os.path.join(OUT, pk.replace('_', '-') + '.ts')
    src = edits.get(path) or open(path).read()
    base_key = item_key(r['_base'])
    m = re.search(r'^  ' + base_key + r': \{\n((?:    .*\n)+?)  \},', src, re.M)
    if not m: print('no base', name, base_key); continue
    head = {f: (re.search(r'^    ' + f + r': (.+),$', m.group(1), re.M) or [None, None])[1] for f in ('category', 'detail', 'attunement')}
    rarity = r.get('rarity', '').lower()
    if rarity not in RARITY: print('rarity', name, rarity); continue
    key = item_key(name)
    if re.search(r'^  ' + key + r': \{', src, re.M): print('exists', key); continue
    paras = vom.paragraphs(r.get('entries', []))
    L = [f'  {key}: {{', f'    name: {js(name)},', f'    category: {head["category"]},']
    if head['detail']: L.append(f'    detail: {head["detail"]},')
    L.append(f'    rarity: {js(rarity)},')
    if head['attunement']: L.append(f'    attunement: {head["attunement"]},')
    L.append('    text: [')
    L += [f'      {vom.para_ts(p)},' for p in paras]
    L += ['    ],', f'    publication: refs.publications.{pk},', '  },']
    src = src.rstrip('\n')
    assert src.endswith('})')
    src = src[:-2] + '\n'.join(L) + '\n})\n'
    edits[path] = src
    slug = item_key(name).replace('_', '-')
    assert slug not in have, slug
    label = next(p['label'] for e in cat for p in e['printings'] if p.get('typed', {}).get('publication', {}).get('key') == pk and p.get('label'))
    edition = next(p.get('edition') for e in cat for p in e['printings'] if p.get('typed', {}).get('publication', {}).get('key') == pk and p.get('edition'))
    cat.append({'type': 'items', 'slug': slug, 'name': name, 'summary': summaries[slug], 'group': 'Magic items', 'groups': ['Magic items'],
                'printings': [{'id': pk.replace('_', '-'), 'publication': {'ref': 'publication', 'key': pk}, 'label': label, 'edition': edition,
                               'status': 'Published rules', 'player': [], 'gm': [],
                               'typed': {'magicItem': {'ref': 'magicItem', 'key': key}, 'publication': {'ref': 'publication', 'key': pk}}}]})
    have.add(slug)
    print('typed', pk, key)
  for path, src in edits.items(): open(path, 'w').write(src)
  open(CAT, 'w').write(json.dumps(cat, indent=2, ensure_ascii=False) + ('\n' if cat_raw.endswith('\n') else ''))


if __name__ == '__main__':
  main()
