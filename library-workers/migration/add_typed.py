"""Add newly convertible printings to the typed library without regenerating it.

`emit.py` writes every publication module from scratch, which would drop what was added to the
modules since (effects, lore, options). This script takes `parse5e.py` output for printings the
catalog still holds as text, and adds each clean one to its publication's module in place:

    LIBRARY_JSON_DIR=<catalog with only held printings> MIGRATION_OUT=<dir> \
      python3 -I library-workers/migration/parse5e.py beasts,monsters,npcs
    MIGRATION_OUT=<dir> python3 -I library-workers/migration/add_typed.py [names-or-slugs...]

With names or slugs, only those creatures are added. A creature whose key its module already
has is left alone and reported. An older reprint (SRD 5.1, Basic Rules) of a block in the batch
or already typed in its core book becomes a `reprintedIn` of that book. Each added printing's
catalog record is reduced to a `typed` ref, as `emit.py` does. Run `bunx oxfmt` on the touched
files and `bun run generate:refs` afterwards.
"""
import json, os, re, sys, collections

sys.path.insert(0, os.path.dirname(__file__))
import emit  # noqa: E402

REPO = emit.REPO
MON = os.path.join(REPO, 'src/data/library/monsters')
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']
KEY_LINE = re.compile(r'^    ([a-z0-9_]+): \{$')


def module_path(pk):
  return os.path.join(MON, pk.replace('_', '-') + '.ts')


def module_keys(text):
  return [m.group(1) for l in text.split('\n') for m in [KEY_LINE.match(l)] if m]


def insert_entry(text, key, lines):
  '''Insert one monster's lines in key order among the module's monsters.'''
  rows = text.split('\n')
  start = rows.index('  monsters: {')
  end = max(i for i, l in enumerate(rows) if l == '  },')
  at = end
  for i in range(start + 1, end):
    m = KEY_LINE.match(rows[i])
    if m and m.group(1) > key:
      at = i
      break
  rows[at:at] = lines
  out = '\n'.join(rows)
  if 'rules.' in '\n'.join(lines) and 'const { rules } = campaignRefs' not in out:
    out = out.replace("import { refs } from '#/data/generated/library-refs.ts'\n",
                      "import { refs } from '#/data/generated/library-refs.ts'\n"
                      "import { refs as campaignRefs } from '#/data/generated/refs.ts'\n", 1)
    out = out.replace("\nexport default createPublicationMonsters", "\nconst { rules } = campaignRefs\n\nexport default createPublicationMonsters", 1)
  return out


def add_reprint(text, key, pk):
  '''Add a publication to an existing entry's `reprintedIn`.'''
  rows = text.split('\n')
  i = next(i for i, l in enumerate(rows) if l == f'    {key}: {{')
  ref = f'refs.publications.{pk}'
  for j in range(i + 1, min(i + 40, len(rows))):
    l = rows[j]
    if l.startswith('      reprintedIn: ['):
      if ref in l:
        return text
      if l.endswith('],'):
        items = [x.strip() for x in l[len('      reprintedIn: ['):-2].split(',') if x.strip()]
        rows[j] = '      reprintedIn: [' + ', '.join(sorted(items + [ref])) + '],'
        return '\n'.join(rows)
      # A multi-line list: add a line after the opening.
      rows.insert(j + 1, f'        {ref},')
      return '\n'.join(rows)
    if l.startswith('      stats: {'):
      break
  # name line is the first; insert after it
  rows.insert(i + 2, f'      reprintedIn: [{ref}],')
  return '\n'.join(rows)


def main():
  want = {a.lower() for a in sys.argv[1:]}
  rows = json.load(open(os.path.join(os.environ['MIGRATION_OUT'], 'out-beasts-monsters-npcs.json')))
  rows = [r for r in rows if not r['issues'] and r['type'] in ('beasts', 'monsters', 'npcs')]
  if want:
    rows = [r for r in rows if r['name'].lower() in want or r['slug'] in want]
  recs = {}
  for f in FILES:
    for rec in json.load(open(os.path.join(CAT, f + '.json'))):
      for p in rec['printings']:
        recs[(rec['type'], rec['slug'], p['id'])] = p
  # A variant printing ("Diseased Giant Rat" under the giant rat) is not its creature's block:
  # it becomes an option, never the creature itself.
  rows = [r for r in rows if not (recs.get((r['type'], r['slug'], r['printing'])) or {}).get('variantName')]
  for r in rows:
    if r['label'] in emit.OPEN5E_PUBS:
      emit.PUBS[r['label']] = emit.OPEN5E_PUBS[r['label']]
    if r['label'] not in emit.PUBS:
      emit.PUBS[r['label']] = emit.publication_for(r, recs.get((r['type'], r['slug'], r['printing'])) or {'gm': []})
  bykey = collections.defaultdict(dict)
  for r in rows:
    # A duplicate catalog entry carries a hash suffix ("saber-toothed-tiger-77a042eb"); its key
    # comes from the creature's name instead.
    slug = r['slug']
    if re.search(r'-[0-9a-f]{8}$', slug):
      slug = emit.kebab(re.sub(r'[\u00ad\u2010-\u2015-]+', '-', r['name']))
    key = emit.ALIASES.get(emit.keyify(slug), emit.keyify(slug))
    bykey[key].setdefault(emit.PUBS[r['label']][0], r)
  typed = {}
  report = []
  new_pubs = set()
  for key, pubs in sorted(bykey.items()):
    holders = {}
    reprints = collections.defaultdict(list)
    for pk, r in pubs.items():
      target = emit.REPRINT_OF.get(pk)
      if target and target in pubs and emit.same_block(pubs[target]['block'], r['block']):
        reprints[target].append(pk)
        continue
      own = module_keys(open(module_path(pk)).read()) if os.path.exists(module_path(pk)) else []
      if target and os.path.exists(module_path(target)) and key in module_keys(open(module_path(target)).read()) and key not in own:
        # The core book already holds this creature: the older printing is its reprint.
        t = open(module_path(target)).read()
        open(module_path(target), 'w').write(add_reprint(t, key, pk))
        typed[(r['type'], r['slug'], r['printing'])] = (key, pk)
        report.append(f'reprint {pk}/{key} -> {target}')
        continue
      holders[pk] = r
    for pk, r in holders.items():
      path = module_path(pk)
      src = recs.get((r['type'], r['slug'], r['printing'])) or {'gm': []}
      lines = [l.replace('refs.rules.', 'rules.') for l in emit.monster_lines(key, r, src, reprints.get(pk), [])]
      if os.path.exists(path):
        text = open(path).read()
        if key in module_keys(text):
          # The book's creature is typed already: this printing is another catalog copy of it
          # (a duplicate entry, or the same creature listed as an NPC), and now points at it.
          variant = (recs.get((r['type'], r['slug'], r['printing'])) or {}).get('variantName')
          if not variant and (f"    {key}: {{\n      name: {emit.js(r['name'])}," in text or f"    {key}: {{\n      name: '{r['name']}'," in text):
            typed[(r['type'], r['slug'], r['printing'])] = (key, pk)
            report.append(f'link {pk}/{key}: the module already has it')
          else:
            report.append(f'skip {pk}/{key}: module already has it')
          continue
        text = insert_entry(text, key, lines)
      else:
        text = '\n'.join(["import { refs } from '#/data/generated/library-refs.ts'",
                          "import { createPublicationMonsters } from '#/definitions/library.ts'", '',
                          'export default createPublicationMonsters({', f'  publication: refs.publications.{pk},',
                          '  monsters: {', '  },', '})', ''])
        text = insert_entry(text, key, lines)
        new_pubs.add(pk)
      open(path, 'w').write(text)
      typed[(r['type'], r['slug'], r['printing'])] = (key, pk)
      report.append(f'add {pk}/{key}')
      for x in reprints.get(pk, []):
        rr = pubs[x]
        typed[(rr['type'], rr['slug'], rr['printing'])] = (key, x)
        report.append(f'reprint {x}/{key} -> {pk}')
  if new_pubs:
    idx = os.path.join(MON, '_index.ts')
    files = sorted({f for f in os.listdir(MON) if f.endswith('.ts') and f != '_index.ts'})
    L = [f"import {f[:-3].replace('-', '_')} from './{f}'" for f in files]
    L += ['', '/** Every publication whose monsters the library holds as typed data. */',
          'export default [' + ', '.join(f[:-3].replace('-', '_') for f in files) + ']', '']
    open(idx, 'w').write('\n'.join(L))
    pubs_path = os.path.join(REPO, 'src/data/library/publications.ts')
    text = open(pubs_path).read()
    have = set(re.findall(r'^  ([a-z0-9_]+): \{$', text, re.M))
    add = []
    for label, (pk, name, pub, year, rs, pdf) in emit.PUBS.items():
      if pk in new_pubs and pk not in have:
        e = [f'  {pk}: {{', f'    name: {emit.js(name)},']
        if pub: e.append(f'    publisher: {emit.js(pub)},')
        if year: e.append(f'    year: {year},')
        e.append(f'    ruleset: {emit.js(rs)},')
        if pdf: e.append(f'    pdf: {emit.js(pdf)},')
        e.append('  },')
        add += e
        report.append(f'new publication {pk}')
    if add:
      text = text.rstrip('\n')
      assert text.endswith('})')
      text = text[:-2] + '\n'.join(add) + '\n})\n'
      open(pubs_path, 'w').write(text)
  for f in FILES:
    path = os.path.join(CAT, f + '.json')
    raw = open(path).read()
    data = json.loads(raw)
    changed = 0
    for rec in data:
      # Typed creatures this record already shows, from printings typed before this run.
      before = {(p['typed']['monster']['key'], p['typed']['publication']['key']) for p in rec['printings'] if p.get('typed', {}).get('monster')}
      kept = []
      for p in rec['printings']:
        types = ('beasts', 'monsters') if rec['type'] in ('beasts', 'monsters') else (rec['type'],)
        hit = None if p.get('typed') else next((typed[k] for k in [(t, rec['slug'], p['id']) for t in types] if k in typed), None)
        if hit:
          changed += 1
          # A second copy of a printing this record already shows typed is dropped.
          if hit in before: continue
          key, pk = hit
          for k in ['gm', 'player', 'status', 'edition', 'abilityDisplay', 'variantName']:
            p.pop(k, None)
          p['typed'] = {'monster': {'ref': 'monster', 'key': key}, 'publication': {'ref': 'publication', 'key': pk}}
        kept.append(p)
      rec['printings'] = kept
    if changed:
      open(path, 'w').write(json.dumps(data, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
  for line in report:
    print(line)
  print('typed', len(typed))


if __name__ == '__main__':
  main()
