"""Lay out the library's own NPCs (its quay champions, route wardens and ward tenders) like any
other printing, so parse5e can type them: the challenge rating as a number, fixed hit points
where they have no hit dice, a classification from their species, skills, senses and
languages in one line, and the DM notes (kind, role, motive, hook, tactics, unnamed traits) as
table notes. Their printing is the library's own book, The Lost Hope DM Library.

    python3 -I library-workers/migration/own_npcs_tidy.py
"""
import json, os, re

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PATH = os.path.join(REPO, 'src/lib/published-library-catalog/entries.json')
KINDS = ('Quay champion', 'Route warden', 'Ward tender')


def attack_line(l):
  '''"Hook staff. Melee attack +4, reach 5 ft." reads "Hook Staff. Melee Attack Roll: +4, reach 5 ft.".'''
  name, dot, body = l.partition('. ')
  if dot: name = ' '.join(w if w[:1].isupper() or w in ('of', 'the', 'and') else w.capitalize() for w in name.split(' '))
  body = re.sub(r'^(Melee|Ranged)( spell)? attack \+(\d+)', lambda m: f"{m.group(1)}{' Spell' if m.group(2) else ''} Attack Roll: +{m.group(3)}", body)
  body = re.sub(r'^\+(\d+) to hit, reach', r'Melee Attack Roll: +\1, reach', body)
  body = re.sub(r'\bHit (\d+ \()', r'Hit: \1', body)
  return f'{name}{dot}{body}'


def main():
  raw = open(PATH).read()
  data = json.loads(raw)
  n = 0
  for r in data:
    for p in r['printings']:
      if p['label'] not in KINDS or p.get('typed') or 'gm' not in p: continue
      sec = {s['title']: s['lines'] for s in p['gm']}
      stats = []
      for l in sec.get('Statistics', []):
        k, _, v = l.partition(' · ')
        if k == 'Challenge': v = re.sub(r'^Provisional CR\s*', '', v).split(' ')[0]
        if k in ('STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'): k = k.capitalize()
        stats.append(f'{k} · {v}')
      if not any(l.startswith('Hit dice') for l in stats): stats.append('Hit dice · none')
      species = (sec.get('Species') or ['Humanoid'])[0]
      kind = re.sub(r'\s*\(.*\)', '', species).lower()
      other = []
      if sec.get('Skills'): other.append('Skills ' + ', '.join(sec['Skills']))
      other.append('Senses ' + ', '.join(sec.get('Senses') or ['passive Perception 10']))
      other.append('Languages ' + ', '.join(sec.get('Languages') or ['—']))
      notes = [f"{p['label']}: {sec['Role'][0]}" if sec.get('Role') else p['label'], f'Species: {species}']
      for t in ('Motive', 'Hook', 'Tactics'):
        if sec.get(t): notes.append(f"{t}: {' '.join(sec[t])}")
      traits = []
      for l in sec.get('Traits', []):
        # A trait with a name ("Ward Lore. …") stays a trait; a note ("Knows a nearby route…") is a note.
        (traits if re.match(r"^[A-Z][\w'’-]*(?: [A-Z][\w'’-]*){0,3}\. ", l) else notes).append(l)
      gm = [{'title': 'Statistics', 'lines': stats}, {'title': 'Classification', 'lines': [f'Medium humanoid ({kind})']},
            {'title': 'Other statistics', 'lines': ['. '.join(other) + '.']}]
      if traits: gm.append({'title': 'Traits', 'lines': ['\n'.join(traits)]})
      if sec.get('Actions'): gm.append({'title': 'Actions', 'lines': ['\n'.join(attack_line(l) for l in sec['Actions'])]})
      gm.append({'title': 'Table notes', 'lines': notes})
      p['gm'] = gm
      p['label'] = 'The Lost Hope DM Library'
      p['edition'] = 'Fifth edition compatible'
      n += 1
  # The library's own animals print their attacks as "+4 to hit, reach 5 ft.".
  for r in data:
    for p in r['printings']:
      if p['label'] == 'The Lost Hope DM Library' and not p.get('typed'):
        for sec_ in p.get('gm', []):
          if sec_['title'] == 'Actions':
            sec_['lines'] = ['\n'.join(attack_line(x) for x in re.split(r'(?<=\.) (?=[A-Z][\w’\'-]*(?: [A-Z][\w’\'-]*){0,3}(?: \([^)]*\))?\. )', ' '.join(sec_['lines'])))]
  open(PATH, 'w').write(json.dumps(data, indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
  print('tidied', n)


if __name__ == '__main__':
  main()
