"""Restore the rules text of Vault of Magic items whose typed text stops short.

Open5e's copy of Vault of Magic leaves out the named properties that follow "It has the
following properties." This reads the full entries from structured data of the same openly
licensed book and rewrites the `text` of each typed item whose text is clearly shorter.

    python3 -I library-workers/migration/items_vom_text.py <vault-of-magic.json>

Conditions become rules references, as in the rest of the module. An item whose text points at
anything but rules terms is left alone.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
import bestiary_5et as b5  # noqa: E402
import emit  # noqa: E402

PATH = os.path.join(emit.REPO, 'src/data/library/magic-items/vault-of-magic.ts')


def paragraphs(entries):
  out = []
  for e in entries:
    if isinstance(e, str): out.append(b5.text(e, False))
    elif isinstance(e, dict) and e.get('type') == 'list':
      out += [b5.text(i, False) for i in e.get('items', [])]
    elif isinstance(e, dict) and e.get('type') == 'table':
      if e.get('caption'): out.append('Table: ' + b5.text(e['caption'], False))
      if e.get('colLabels'): out.append(' · '.join(b5.text(c, False) for c in e['colLabels']))
      out += [' · '.join(b5.text(c, False) for c in r) for r in e.get('rows', [])]
    elif isinstance(e, dict) and e.get('name') and e.get('entries'):
      sub = paragraphs(e['entries'])
      if sub: out.append(b5.text(e['name'], False).rstrip('.') + '. ' + sub[0]); out += sub[1:]
    elif isinstance(e, dict) and e.get('entries'):
      out += paragraphs(e['entries'])
    else:
      t = b5.text(e, False)
      if t: out.append(t)
  return [re.sub(r'\s+', ' ', p).strip() for p in out if p and p.strip()]


def para_ts(p):
  parts = []
  for t in emit.cond_tokens(p):
    parts.append(emit.js(t) if isinstance(t, str) else 'rules.' + t['rule'])
  return '[' + ', '.join(parts) + ']'


def closing(s, i):
  depth, quote = 0, None
  while i < len(s):
    c = s[i]
    if quote:
      if c == '\\': i += 2; continue
      if c == quote: quote = None
    elif c in "'\"`": quote = c
    elif c in '{[': depth += 1
    elif c in '}]':
      depth -= 1
      if depth == 0: return i
    i += 1
  raise ValueError('unbalanced')


def main():
  hb = {i['name'].lower(): i for i in json.load(open(sys.argv[1]))['item']}
  src = open(PATH).read()
  n = 0
  pos = 0
  out = []
  for m in re.finditer(r"^  ([a-z0-9_]+): \{\n    name: (['\"])(.+?)\2,", src, re.M):
    key, name = m.group(1), m.group(3).replace("\\'", "'")
    h = hb.get(name.lower())
    if not h: continue
    start = m.start()
    end = closing(src, src.index('{', start))
    block = src[start:end]
    tm = re.search(r'\n    text: \[', block)
    if not tm: continue
    t_end = closing(block, tm.end() - 1)
    old = block[tm.end():t_end]
    old_plain = ' '.join(a or b for a, b in re.findall(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"", old))
    if re.search(r'\{\s*(effect|ability|roll|dc|toHit)\b', old): continue
    full = paragraphs(h.get('entries', []))
    if len(' '.join(full)) <= len(old_plain) * 1.15 + 40: continue
    new = '\n' + ''.join(f'      {para_ts(p)},\n' for p in full) + '    '
    out.append((start + tm.end(), start + t_end, new, key))
  for a, b, new, key in sorted(out, reverse=True):
    src = src[:a] + new + src[b:]
    n += 1
  open(PATH, 'w').write(src)
  print('restored', n, 'items:', ', '.join(sorted(k for *_, k in out)))


if __name__ == '__main__':
  main()
