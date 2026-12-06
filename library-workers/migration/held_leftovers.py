"""Ready the creatures #341 listed as having no playable stat block for parse5e.py and add_typed.py.

    python3 -I library-workers/migration/held_leftovers.py <al-printings.json>

<al-printings.json> is `srd51_monsters.py` output for the Adventurers League modules these
creatures come from (columns.sh on each module PDF, then srd51_monsters.py with the catalog's
label), with each block's name set to its catalog name. The script edits the catalog in place:

- A module's stat block replaces the catalog's summary of it, cleaned of what the PDF text ran
  into it (page footers, the purchaser watermark, the next section) and of its typos where the
  block itself gives the answer ("1d64 + 3" whose printed average is 5 is 1d4 + 3).
- A worker's text that the converter can't read is put in the standard layout: hit points the
  book prints without hit dice, a versatile weapon's two-handed damage, sections that are notes
  for the table.
- A creature whose block is another creature's, word for word or with changes it names, joins
  that creature as a printing named on its tab, as merge_variants.py does.

Then run parse5e.py on the held printings and add_typed.py with the names it lists.
"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CAT = os.path.join(REPO, 'src/lib/published-library-catalog')
FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z']
# What a printing keeps of its own when a module's block replaces its statistics.
KEEP = {'description', 'habitats', 'habitat', 'appearance', 'printed source', 'references', 'lore topics in the source',
        'treasure', 'adapted from', 'source notes', 'printing note', 'encounter ecology', 'at the table', 'table notes'}
WATERMARK = re.compile(r'\s*(?:DD[A-Z]{2}\d+-\d+ [^.]*?)?\s*\S+ \S+ \(order #\d+\)\s*')

# Text fixes to a module's block, by catalog slug: (section, old, new).
AL_FIXES = {
  'goblyn': [('Actions', 'pierce damage', 'piercing damage')],
  'rothe-zombie': [('Actions', re.compile(r' Harried in Hillsfar DM Appendix.*$', re.S), '')],
  'mist-zombie-lesser-strahd-zombie': [
    ('Actions', ' ersonal use only.', ''),
    ('Actions', 'Claw. Melee Weapon Attack (severed limb only):', 'Claw (Severed Limb Only). Melee Weapon Attack:'),
  ],
  'burgomaster-ivan-randovich': [
    ('Other statistics', 'darkvision, passive Perception.', 'darkvision, passive Perception 10.'),
    ('Traits', WATERMARK, ' '),
    ('Reactions', 'with the ally.\nThe ally', 'with the ally. The ally'),
    ('Reactions', 'see his attacker', 'see his attacker.'),
  ],
  'farvnik-the-venomous': [
    ('Traits', 'insect plague Poison Strike (3/Day).', 'insect plague.\nPoison Strike (3/Day).'),
    ('Actions', 'ranged 20 ft./60 ft.', 'range 20/60 ft.'),
  ],
  'half-dragon-troll': [],
  'half-dragon-ettin': [('Other statistics', 'Perception +4 Damage', 'Perception +4. Damage')],
  'the-visitor': [
    ('Other statistics', 'Deception +2,.', 'Deception +2.'),
    ('Other statistics', WATERMARK, ' '),
    ('Traits', '6th·level', '6th-level'),
    ('Traits', ' Split Enchantment.', '\nSplit Enchantment.'),
    ('Traits', 'fear, hypnotic pattern', 'fear, hypnotic pattern.'),
    # The printed average, 5, is 1d4 + 3; "1d64" is the module's typo.
    ('Actions', 'reach 10ft.', 'reach 10 ft.'),
    ('Actions', '5 (1d64+ 3)', '5 (1d4 + 3)'),
    ('Actions', ' Cape of the Mountebank', '\nCape of the Mountebank'),
    # The page break cut the reaction's last sentence from srd51_monsters.py's text.
    ('Reactions', 'not including you or itself.', "not including you or itself. On a successful saving throw, the Visitor can't use this feature on the same attacker again until he finishes a long rest."),
  ],
}
# Sections the module prints that srd51_monsters.py did not read whole.
AL_SECTIONS = {
  'burgomaster-ivan-randovich': {
    'Legendary actions': [
      "The Burgomaster can take 3 legendary actions, choosing from the options below. Only one legendary action option can be used at a time, and only at the end of another creature's turn. The Burgomaster regains spent legendary actions at the start of her turn. The Burgomaster can’t use the same legendary action twice in consecutive rounds.\n"
      'Breath of Malice. The Burgomaster breathes a 15-foot cone of poisonous gas. Creatures who enter or start their turn in the cloud must succeed on a DC 13 Constitution saving throw or take 14 (4d6) poison damage and become poisoned for 1 hour. A poisoned target can repeat the saving throw at the end of each of its turns, ending the poisoned condition on itself on a success.\n'
      'Poisoned Dagger. The Burgomaster makes a dagger attack against two different targets.\n'
      'Not This Time! (Costs 2 Actions). The Burgomaster teleports 60 feet and makes a dagger attack. At both his departure and arrival location, he leaves a 10-foot radius cloud of dense smoke that heavily obscures the area.\n'
      'Obsessive Redemption (Costs 3 Actions). The Burgomaster regains 33 (5d8 + 10) hit points.',
    ],
    'Table notes': ['The module prints darkvision without its range.'],
  },
}

# A worker's text put in the standard layout, by slug: (section, old, new); a section of None adds
# a statistic line.
TEXT_FIXES = {
  # Lost Mine of Phandelver gives each of these a fixed number of hit points and no hit dice.
  **{slug: [(None, None, 'Hit dice · none')] for slug in
     ('brughor-axe-biter', 'king-grol', 'lhupo', 'yeemik', 'yegg', 'targor-bloodsword')},
  'targor-bloodsword': [
    (None, None, 'Hit dice · none'),
    ('Actions', 'Hit: 5 (1d8 + 1) slashing one-handed or 6 (1d10 + 1) when wielded in two hands.',
     'Hit: 5 (1d8 + 1) slashing damage, or 6 (1d10 + 1) slashing damage if used with two hands.'),
  ],
  'animated-staff-of-frost': [
    (None, None, 'Hit dice · none'),
    ('Traits', 'Sentient construct.', 'Sentient Construct.'),
    ('Traits', 'Breaking the staff.', 'Breaking the Staff.'),
    ('Actions', 'Staff Strike. Melee weapon attack +5, reach 5 ft. Hit: 7 (2d6) bludgeoning plus 1 cold damage.',
     'Staff Strike. Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 7 (2d6) bludgeoning damage plus 1 cold damage.'),
  ],
  'king-grol': [
    (None, None, 'Hit dice · none'),
    ('Actions', 'Hit: 9 (2d6 + 2) piercing in melee or 5 (1d6 + 2) piercing at range.',
     'Hit: 9 (2d6 + 2) piercing damage in melee, or 5 (1d6 + 2) piercing damage at range.'),
  ],
  'ras-nsi': [
    ('Actions', 'A hit deals 5 (1d4 + 3) piercing and 7 (2d6) poison damage.',
     'A hit deals 5 (1d4 + 3) piercing damage plus 7 (2d6) poison damage.'),
    ('Actions', 'A hit deals 7 (1d8 + 3) slashing damage, or 8 (1d10 + 3) with two hands, plus 7 (2d6) fire damage.',
     'A hit deals 7 (1d8 + 3) slashing damage, or 8 (1d10 + 3) slashing damage if used with two hands, plus 7 (2d6) fire damage.'),
  ],
  # Weapon Invention's numbered options stay one action: the converter would read each as an
  # ability of its own and lose the save that follows a hit.
  'kobold-inventor': [('Actions', re.compile(r'\n(\d)\. ([^.]+)\. '), r' (\1) \2: ')],
  'doty-x': [('Other statistics', 'Dexterity saves +4, Constitution +5.', 'Saving Throws Dex +4, Con +5.')],
  'voiceless-talker-graywarper': [
    (None, None, 'Hit dice · none'),
    ('Actions', 'Melee or ranged power attack, +7 to hit, reach 5 ft. or range 60 ft., one target. Hit 4 psychic damage per attacker.',
     'Melee or ranged power attack, +7 to hit, reach 5 ft. or range 60 ft., one target. Hit: 4 psychic damage per attacker.'),
    # "DC 11 + the number of attackers" is not a DC the block works out.
    ('Actions', 'makes a Charisma save with DC 11 + the number of attackers.',
     'makes a Charisma saving throw against a DC of 11 plus the number of attackers.'),
  ],
  # The Lost Hope DM Library's own NPCs.
  'edda-brackenrow': [
    ('Actions', 'Concentration, up to 1 minute.',
     'Concentration, up to 1 minute.\nShillelagh Staff. Melee Attack Roll: +5, reach 5 ft. Hit: 7 (1d8 + 3) bludgeoning damage. Edda attacks this way only while Shillelagh lasts.'),
    ('Bonus actions', "Shillelagh. For 1 minute, Edda's staff is magical. Melee Attack Roll: +5, reach 5 ft. Hit: 7 (1d8 + 3) bludgeoning damage.",
     "Shillelagh. For 1 minute, Edda's staff is magical, and she attacks with Shillelagh Staff."),
  ],
  'sivi-amberwing': [
    (None, None, None),
    ('Traits', 'Gliding Wings. Sivi cannot hover', 'Gliding Wings. Sivi glides up to 40 ft. She cannot hover'),
  ],
}
# A summary's statistics in the standard layout, by slug: sections replaced, then sections removed.
SECTIONS = {
  'scufflecup-teacup': (
    {'Actions': ['Slam. Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 4 (1d3 + 2) bludgeoning damage.']},
    ['Attacks', 'Actions reference'],
  ),
}
# Sections that are notes for the table, by slug: their lines join the printing's table notes,
# headed by the section's title.
TO_NOTES = {
  **{slug: ['Encounter'] for slug in
     ('brughor-axe-biter', 'king-grol', 'lhupo', 'yeemik', 'yegg', 'targor-bloodsword', 'animated-staff-of-frost')},
  'bigger-mimic': ['Role'],
  'haunt': ['Role'],
  'doty-x': ['Encounter context'],
  'ras-nsi': ['Death curse', 'Fane of the Night Serpent'],
  'voiceless-talker-graywarper': ['Role', 'Psionic Powers (MCDM)', 'MCDM minion rules'],
}
# Creatures whose block is another creature's, by slug: (the creature it joins, the tab's name,
# table notes to add). Each printing's own text still says what differs.
FOLDS = {
  'arabelle': ('commoner', 'Arabelle', []),
  'braelen-hatherhand': ('commoner', 'Braelen Hatherhand', []),
  'rabbithead': ('commoner', 'Rabbithead', []),
  'meeseeks': ('commoner', 'Meeseeks', []),
  'conservatory-student': ('noble', 'Conservatory Student', []),
  'cassyt': ('acolyte', 'Cassyt', []),
  'testain': ('veteran', 'Testain', []),
  'great-chief-halric-bonesnapper': ('berserker', 'Great Chief Halric Bonesnapper', []),
  'galvan': ('dragonsoul', 'Galvan', []),
  'hill-giant-blorbo': ('hill-giant', 'Blorbo', []),
  'dum-dum-goblin': ('goblin', 'Dum-Dum Goblin', []),
  'animated-wand': ('animated-object', 'Animated Wand', []),
  # The module prints the mummy lord's block under "Vragni Moonsmith, Mummy Lord".
  'lord': ('mummy-lord', 'Vragni Moonsmith', []),
  # The module prints the ancient green dragon's block as Gnawbones, with these changes.
  'gnawb': ('ancient-green-dragon', 'Gnawbones', [
    'Corruption in Kryptgarden plays this ancient green dragon as Gnawbones.',
    'Its AC drops to 16 if the Purple Flag has been raised.',
    'After 40 hit points of damage, the dragon moves on to another group.',
    'No attack deals more than 10 damage if the Purple Flag has been raised.',
    'It takes no legendary actions during the adventure.',
  ]),
}


def sec(p, title):
  return next((s for s in p['gm'] if s['title'].lower() == title.lower()), None)


def apply(text, old, new):
  if isinstance(old, re.Pattern):
    out = old.sub(new, text)
  else:
    out = text.replace(old, new)
  if out == text: raise SystemExit(f'fix not applied: {old!r}')
  return out


def main():
  data = {f: json.load(open(os.path.join(CAT, f + '.json'))) for f in FILES}
  mons = {r['slug']: r for f in FILES for r in data[f] if r['type'] in ('monsters', 'npcs')}
  pdf = {r['slug']: r['printings'][0] for r in json.load(open(sys.argv[1]))}

  for slug, fixes in AL_FIXES.items():
    rec = mons[slug]
    p = next(q for q in rec['printings'] if q['label'] == pdf[slug]['label'])
    new = json.loads(json.dumps(pdf[slug]['gm']))
    for title, old, repl in fixes:
      s = next(s for s in new if s['title'] == title)
      s['lines'] = [apply('\n'.join(s['lines']), old, repl)]
    for title, lines in AL_SECTIONS.get(slug, {}).items():
      s = next((s for s in new if s['title'] == title), None)
      if s: s['lines'] = lines
      else: new.append({'title': title, 'lines': lines})
    for s in new:
      s['lines'] = [x for l in s['lines'] for x in [re.sub(r'[ \t]+', ' ', l).strip()] if x]
    p['gm'] = new + [s for s in p['gm'] if s['title'].lower() in KEEP and not any(n['title'] == s['title'] for n in new)]
    p['status'] = 'Stat block'
    print('module block', slug)

  for slug, fixes in TEXT_FIXES.items():
    p = next(q for q in mons[slug]['printings'] if 'gm' in q)
    for title, old, new in fixes:
      if title is None and new is None:
        # Glide is not a speed the block holds: it is in the Gliding Wings trait.
        st = sec(p, 'Statistics')
        st['lines'] = [re.sub(r', glide \d+ ft\.$', '', l) if l.startswith('Speed') else l for l in st['lines']]
        continue
      if title is None:
        sec(p, 'Statistics')['lines'].append(new)
        continue
      s = sec(p, title)
      s['lines'] = [apply('\n'.join(s['lines']), old, new)]
      # The same text in the creature's other printings (Volo's and Monsters of the Multiverse).
      for q in mons[slug]['printings']:
        t = sec(q, title) if q is not p and 'gm' in q else None
        if t and isinstance(old, re.Pattern) and old.search('\n'.join(t['lines'])):
          t['lines'] = [apply('\n'.join(t['lines']), old, new)]
    print('text', slug)

  for slug, (put, drop) in SECTIONS.items():
    p = next(q for q in mons[slug]['printings'] if 'gm' in q)
    p['gm'] = [s for s in p['gm'] if s['title'] not in drop]
    for title, lines in put.items():
      p['gm'].append({'title': title, 'lines': lines})
    print('sections', slug)

  for slug, titles in TO_NOTES.items():
    for p in mons[slug]['printings']:
      if 'gm' not in p: continue
      notes = sec(p, 'Table notes')
      add = []
      for t in titles:
        s = sec(p, t)
        if not s: continue
        p['gm'].remove(s)
        add += [f'{t}: {s["lines"][0]}'] + s['lines'][1:]
      if not notes:
        notes = {'title': 'Table notes', 'lines': []}
        p['gm'].append(notes)
      notes['lines'] = add + notes['lines']
    print('notes', slug)

  for slug, (target, variant, notes) in FOLDS.items():
    src, dst = mons[slug], mons[target]
    ids = {p['id'] for p in dst['printings']}
    for p in src['printings']:
      p = dict(p)
      p['variantName'] = variant
      if notes:
        s = sec(p, 'Table notes')
        if not s: p['gm'].append(s := {'title': 'Table notes', 'lines': []})
        s['lines'] = notes + s['lines']
      if not p.get('art') and src.get('art'): p['art'] = src['art']
      if p['id'] in ids: p['id'] = f"{p['id']}-{slug}"
      dst['printings'].append(p)
    if not dst.get('art') and src.get('art'): dst['art'] = src['art']
    for f in FILES:
      data[f] = [r for r in data[f] if r is not src]
    print('fold', slug, '->', target, '·', variant)

  for f in FILES:
    path = os.path.join(CAT, f + '.json')
    raw = open(path).read()
    text = json.dumps(data[f], indent=2, ensure_ascii=False) + ('\n' if raw.endswith('\n') else '')
    # Links to a folded entry's page point at the entry it joined.
    text = re.sub(r'/library/monsters/([a-z0-9-]+)(?=["?#)\s/])',
                  lambda m: '/library/monsters/' + (FOLDS[m.group(1)][0] if m.group(1) in FOLDS else m.group(1)), text)
    open(path, 'w').write(text)


if __name__ == '__main__':
  main()
