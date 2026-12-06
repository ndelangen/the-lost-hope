"""Take the PDF page furniture out of the Adventurers League creatures typed from module PDFs.

    python3 -I library-workers/migration/al_page_furniture.py <junk.json>

The module PDFs ran their footers into the last stat block on a page: the purchaser watermark,
"personal use only" with its first letter cut, and the DM appendix that follows the last block (the
NPC summary, maps, handouts), which the converter read as more actions. <junk.json> lists those
appendix actions as {file, creature, ability}; this script removes them and strips the footer
text from every string in the modules. Run `bunx oxfmt src/data/library` afterwards.
"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MON = os.path.join(REPO, 'src/data/library/monsters')

TITLES = ['City of Danger', 'The Malady of Elventree', 'Harried in Hillsfar', 'Herald of the Moon',
          'It’s All in the Blood', 'The Occupation of Szith Morcane',
          'Flames of Kythorn Flames of Kythorn Map: The Wave and Wink Flames of Kythorn']
HEADER = 'This section is provided to the Dungeon Master to help keep track of the various NPCs present in the adventure.'
FOOTERS = [
  # The appendix heading the last action ran into.
  re.compile(r'\s*(?:' + '|'.join(map(re.escape, TITLES)) + r') DM Appendix: NPC ' + re.escape(HEADER)),
  re.compile(r'\s*\.?\s*Appendix: (?:Map \d+ )?(?:DM Appendix: )?NPC Summary ' + re.escape(HEADER)),
  # The purchaser watermark, with the module's code and title before it.
  re.compile(r'\s*(?:DD[A-Z]{2}\d+-\d+ [A-Z][\w’\' ]*? )?[A-Z][a-z]+ [A-Z][a-z]+ \(orde?r? #\d+\)'),
  re.compile(r'\s*[Ee]rsonal use only ?\.?'),
]
# Text a footer left behind that only makes sense with the footer, by file: (old, new).
EXACT = {
  'ddal04-02-the-beast.ts': [(r"'\s*\.?\s*Player Handout: Alina’s\s*\.?'", "''")],
  'ddal04-04-the-marionette.ts': [(r"otherDefenses: \['Immunities: poison'\],", 'damageImmunities: [rules.poison],')],
  'ddex3-13-writhing-in-the-dark.ts': [
    (r"' hit points\. DM ',\n\s*\{ ability: 'appendix' \},\n\s*': NPC Summary Glorghakt[^\n]*',", "' hit points.',"),
  ],
  # Abilities the one before ran into, split back out.
  'ddal04-11-the-donjon.ts': [
    (r" Web Sense\. (While in contact with a web, the spider knows the exact location of any other creature in contact with the same web\.)'(,\n\s*\],\n\s*\},)",
     "'\\2\n          {\n            key: 'web-sense',\n            name: 'Web Sense',\n            timing: 'trait',\n            icon: 'gi/GiSpiderWeb',\n            text: ['\\1'],\n          },"),
  ],
  'ddal04-13-the-horseman.ts': [
    (r"(range: \[60, 180\],\n\s*damage: \[\{ dice: '4d10'[^\n]*\n\s*\},\n)\s*text: \[\n\s*' ?Animate Trees \(1/Day\)\. ([^\n]*)',\n(\s*\{ ability: 'slam' \},\n\s*'[^\n]*',\n)\s*\],\n\s*\},",
     "\\1          },\n          {\n            key: 'animate-trees',\n            name: 'Animate Trees',\n            timing: 'action',\n            icon: 'gi/GiMagicSwirl',\n            text: [\n              '\\2',\n\\3            ],\n            uses: 1,\n            recharge: 'Long rest',\n          },"),
  ],
}


def remove_ability(text, creature, key):
  start = text.index(f'\n    {creature}: {{\n')
  nxt = re.compile(r'\n    \w+: \{\n').search(text, start + 1)
  at = text.find(f"\n            key: '{key}',\n", start, nxt.start() if nxt else len(text))
  if at < 0: return text
  open_at = text.rindex('\n          {\n', 0, at + 1)
  close_at = text.index('\n          },', at) + len('\n          },')
  return text[:open_at] + text[close_at:]


def main():
  junk = json.load(open(sys.argv[1]))
  files = sorted({x['file'] for x in junk} | {f for f in os.listdir(MON) if f.startswith('dd')})
  for f in files:
    path = os.path.join(MON, f)
    text = before = open(path).read()
    for x in junk:
      if x['file'] == f: text = remove_ability(text, x['creature'], x['ability'])
    for pat in FOOTERS:
      text = pat.sub('', text)
    for old, new in EXACT.get(f, []):
      text, n = re.subn(old, new, text)
      if n != 1: raise SystemExit(f'{f}: {n} matches for {old[:60]}')
    # A string the footer was all of goes; an attack's rider text that is left empty goes too.
    text = re.sub(r"\n\s*'\s*',", '', text)
    text = re.sub(r"\n\s*text: \[''\],", '', text)
    text = re.sub(r"\n\s*text: \[\s*\],", '', text)
    if text != before:
      open(path, 'w').write(text)
      print('cleaned', f)


if __name__ == '__main__':
  main()
