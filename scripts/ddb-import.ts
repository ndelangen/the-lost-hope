/**
 * `bun run ddb:import <pc_key> [--sheet <file.json>] [--write]`
 *
 * Imports a PC's build from their public D&D Beyond sheet as a draft: prints the diff of the PC's
 * data file, the changes, and the new features and spells that still need rules text and an
 * icon. Nothing is saved unless `--write` is given; the usual way to save is the dev review page
 * (`/dm/pcs/<slug>/import` under `bun run dev`), which shows the same draft and saves it with one
 * click. `--sheet` reads a saved character JSON instead of fetching it.
 *
 * The fetch is an anonymous GET of a Public sheet; it never sends a cookie or login.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { abilityBrief } from '#/lib/ddb-import/draft.ts'

import { draftPcImport, formatted } from './ddb-import-draft.ts'
import { applyRecordEdits } from './record-source.ts'

const args = process.argv.slice(2)
const key = args.find((arg) => !arg.startsWith('--') && args[args.indexOf(arg) - 1] !== '--sheet')
const sheetPath = args.includes('--sheet') ? args[args.indexOf('--sheet') + 1] : undefined
const write = args.includes('--write')

if (!key) {
  console.error('Usage: bun run ddb:import <pc_key> [--sheet <file.json>] [--write]')
  process.exit(2)
}

const color = process.stdout.isTTY
const paint = (code: number, text: string) => (color ? `\u001B[${code}m${text}\u001B[0m` : text)

function section(title: string, lines: readonly string[]) {
  if (lines.length === 0) return
  console.log(`\n${paint(1, title)}`)
  for (const line of lines) console.log(`  - ${line}`)
}

try {
  const sheet = sheetPath ? JSON.parse(await readFile(sheetPath, 'utf8')) : undefined
  const draft = await draftPcImport(key, { sheet })
  const slug = path.basename(draft.pc.file, '.ts')

  console.log(paint(1, `D&D Beyond import draft for ${draft.pc.name}`))
  if (draft.diff)
    console.log(
      `\n${draft.diff
        .split('\n')
        .map((line) =>
          line.startsWith('+') ? paint(32, line) : line.startsWith('-') ? paint(31, line) : line,
        )
        .join('\n')}`,
    )
  else console.log('\nNo changes: the data matches the sheet.')
  section('Changes', draft.changes)
  section(
    'New: needs rules text and an icon (hand each brief to an agent)',
    draft.toWrite.map((entry) => `${entry.kind} ${entry.name} (${entry.source})`),
  )
  section('Sheet names with no library entry (add them to the library, then import again)', [
    ...draft.unmatched.spells.map((name) => `spell ${name}`),
    ...draft.unmatched.proficiencies.map((name) => `training ${name}`),
  ])
  section('Not imported', draft.notImported)
  section('Kept from our data', draft.kept)
  section('On the sheet, not written out as an ability (from earlier levels)', draft.unwritten)

  // The whole draft, with an agent brief for each new entry: the hook for writing their text.
  await mkdir(path.resolve('output/ddb-import'), { recursive: true })
  const saved = path.resolve('output/ddb-import', `${key}.json`)
  await writeFile(
    saved,
    `${JSON.stringify(
      {
        ...draft,
        briefs: draft.toWrite.map((entry) => abilityBrief(draft.pc.name, entry)),
      },
      null,
      2,
    )}\n`,
  )
  console.log(`\nDraft saved to ${path.relative(process.cwd(), saved)}.`)

  if (draft.edits.length === 0) process.exit(0)
  if (write) {
    const file = path.resolve(draft.pc.file)
    const source = await readFile(file, 'utf8')
    await writeFile(file, await formatted(file, applyRecordEdits(source, draft.edits)))
    console.log(paint(32, `Saved ${draft.pc.file}. Run \`bun run verify\` before committing.`))
  } else
    console.log(
      `Review and save it at http://localhost:3000/dm/pcs/${slug}/import (bun run dev), or run again with --write.`,
    )
} catch (error) {
  console.error(paint(31, (error as Error).message))
  process.exit(1)
}
