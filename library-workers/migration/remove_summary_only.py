"""Remove library creatures known only from a summary, which can never be play ready.

    python3 -I library-workers/migration/remove_summary_only.py <filled-ids.json> [--dry]

<filled-ids.json> lists the printings bestiary_5et.py can read in full from structured data:
those have a stat block to type, so they stay.

As Norbert decided (30 November 2026): a creature with no typed printing, whose fifth-edition
printings hold only a summary (armor class, hit points, challenge and ability names; no traits
or actions, no base creature to build on) and that is not the library's own, is removed. A
creature that also has printings from other editions keeps those and loses only the summary.
Links to a removed page in other entries' text become plain text.
"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']
FIVE = {'2014 fifth edition', '2024 fifth edition', '2014 fifth edition compatible', '2024 fifth edition compatible', 'Fifth edition compatible', None}
OWN = ('Quay champion', 'Route warden', 'Ward tender', 'The Lost Hope DM Library')
FULL = ('Actions', 'Traits', 'Base creature', 'Base profile', 'Base profiles', 'Bonus actions', 'Reactions', 'Legendary actions')


FILLED = set()
ART_REFERENCES = set(re.findall(r"['\"]([a-z0-9-]+)['\"]", open(os.path.join(REPO, 'src/data/dm/art-styles.ts')).read()))


def beast(p):
  '''Filler animals stay: they are scenery, not fights.'''
  return any(l.lower().startswith('type · beast') for s in p['gm'] if s['title'] == 'Statistics' for l in s['lines'])


# Adventurers League modules come as PDFs with a text layer: their blocks can still be read.
PDF_BOOK = re.compile(r'^(DDEX|DDAL|DDEP|DDHC)')


def summary_only(p):
  return 'gm' in p and not beast(p) and p['id'] not in FILLED and not PDF_BOOK.match(p['label']) and p.get('edition') in FIVE and 'gm' in p and not p.get('typed') and p['label'] not in OWN and 'Lost Hope' not in p['label'] \
    and not any(s['title'] in FULL for s in p['gm'])


def main():
  dry = '--dry' in sys.argv
  FILLED.update(json.load(open(next(a for a in sys.argv[1:] if not a.startswith('--')))))
  data = {f: json.load(open(os.path.join(CAT, f + '.json'))) for f in FILES}
  raws = {f: open(os.path.join(CAT, f + '.json')).read() for f in FILES}
  removed, trimmed = {}, 0
  for f in FILES:
    keep = []
    for r in data[f]:
      # A creature whose picture is a house-style reference (src/data/dm/art-styles.ts) stays.
      if r['slug'] in ART_REFERENCES: keep.append(r); continue
      if r['type'] in ('monsters', 'npcs') and not any(p.get('typed') for p in r['printings']) and any(summary_only(p) for p in r['printings']):
        rest = [p for p in r['printings'] if not summary_only(p)]
        if not any(p.get('edition') in FIVE for p in rest) and not rest:
          removed[(r['type'], r['slug'])] = r['name']; continue
        if all(p.get('edition') not in FIVE for p in rest) and rest:
          trimmed += len(r['printings']) - len(rest); r['printings'] = rest
      keep.append(r)
    data[f] = keep
  print('removed', len(removed), 'creatures; trimmed', trimmed, 'summary printings of creatures kept for other editions')
  for (t, slug), name in sorted(removed.items()): print(' -', t, slug, name)
  if dry: return
  gone = {slug: name for (t, slug), name in removed.items()}
  for f in FILES:
    text = json.dumps(data[f], indent=2, ensure_ascii=False) + ('\n' if raws[f].endswith('\n') else '')
    open(os.path.join(CAT, f + '.json'), 'w').write(text)
  # Links to a removed page: find them and report; content-renderer links are [label](url) strings.
  hits = 0
  for f in FILES:
    t = open(os.path.join(CAT, f + '.json')).read()
    for slug in gone:
      hits += len(re.findall(r'/library/(?:monsters|npcs)/' + re.escape(slug) + r'(?=["?#)\s/])', t))
  print('links to removed pages left:', hits)


if __name__ == '__main__':
  main()
