"""Fill `languages` for typed library creatures whose book's languages we had not recorded, from
structured bestiary data (the same files bestiary_5et.py reads). A creature the data gives no
languages to prints "—" and gets `languages: []`.

    python3 -I library-workers/migration/languages_5et.py <bestiary-dir> <missing.json>

<missing.json> lists {pub, key, name, links} for each typed creature without languages. Creatures
the data can't settle are printed and left alone.
"""
import glob, json, os, re, sys, collections

sys.path.insert(0, os.path.dirname(__file__))
import bestiary_5et as b5  # noqa: E402
import emit  # noqa: E402

PUB_SOURCES = {'dungeons_of_drakkenheim': 'dungeonsdrakkenheim', 'monsters_of_drakkenheim': 'monstersofdrakkenheim',
               'flee_mortals': 'fleemortals', 'flee_mortals_public_preview': 'fmprev', 'humblewood_tales': 'humblewoodtales',
               'humblewood_campaign_setting': 'humblewoodcampaignsetting', 'monster_manual_2014': 'mm', 'monster_manual_2024': 'xmm',
               'tal_dorei_campaign_setting_reborn': 'taldoreicampaignsettingreborn', 'spelljammer_adventures_in_space': 'bam',
               'ghosts_of_saltmarsh': 'gos', 'planescape_adventures_in_the_multiverse': 'pabtso',
               'mordenkainen_presents_monsters_of_the_multiverse': 'mpmm'}


def norm(n):
  n = n.replace('’', "'").lower()
  n = re.sub(r' \((mcdm|variant|older|younger|svirfneblin)\)$', '', n)
  return n


def main():
  bdir, missing = sys.argv[1:3]
  idx = collections.defaultdict(list)
  everything = {}
  for f in glob.glob(os.path.join(bdir, 'bestiary-*.json')) + glob.glob(os.path.join(bdir, 'hb', '*.json')):
    for m in json.load(open(f)).get('monster', []):
      idx[norm(m['name'])].append(m)
      everything[(m['name'].lower(), m['source'].lower())] = m
  tps = {(t['name'].lower(), t['source'].lower()): t for t in json.load(open(os.path.join(bdir, 'template.json')))['monsterTemplate']}
  edits = collections.defaultdict(dict)
  for c in json.load(open(missing)):
    srcs = {m.group(1).lower() for l in c['links'] if 'bestiary' in l for m in [re.search(r'_([a-z0-9-]+)$', l)] if m}
    if c['pub'] in PUB_SOURCES: srcs.add(PUB_SOURCES[c['pub']])
    cands = idx.get(norm(c['name']), [])
    pick = [m for m in cands if m['source'].lower() in srcs] or cands
    langs = set()
    for m in pick:
      r, probs = b5.resolve(m, everything, tps)
      if r is None or probs: continue
      langs.add(json.dumps([b5.text(x, False).split('|')[0] for x in r.get('languages') or []]))
    if len(langs) != 1:
      print('unsettled', c['pub'], c['name'], sorted(langs))
      continue
    names = json.loads(langs.pop())
    edits[c['pub']][c['key']] = names
  n = 0
  for pk, by_key in edits.items():
    path = os.path.join(emit.REPO, 'src/data/library/monsters', pk.replace('_', '-') + '.ts')
    rows = open(path).read().split('\n')
    for key, names in by_key.items():
      i = rows.index(f'    {key}: {{')
      j = i + 1
      while not re.match(r'      (habitats|appearance|lore|tableNotes|stats): ', rows[j]): j += 1
      rows.insert(j, f'      languages: {emit.js(names)},')
      n += 1
    open(path, 'w').write('\n'.join(rows))
  print('languages filled', n)


if __name__ == '__main__':
  main()
