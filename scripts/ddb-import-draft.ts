/**
 * Drafts the D&D Beyond import of one PC: reads the public character JSON anonymously, sums it
 * (`src/lib/ddb-import/sheet.ts`), matches it to the PC's data and the library
 * (`src/lib/ddb-import/draft.ts`), and previews the saved file as a diff. Nothing is written: the
 * CLI (`scripts/ddb-import.ts`) and the dev review page both save the draft's edits the way the
 * dev write-back does.
 *
 * The request carries no cookie, token or login, ever: only a Public sheet can be read.
 */
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { libraryCatalog } from '#/lib/ddb-import/catalog.ts'
import { draftImport, type PcImportDraft } from '#/lib/ddb-import/draft.ts'
import {
  characterServiceUrl,
  parseSheetResponse,
  readSheet,
  SheetUnavailable,
} from '#/lib/ddb-import/sheet.ts'

import { applyRecordEdits, readRecord } from './record-source.ts'

const ROOT = process.cwd()
const SCRATCH = path.join(ROOT, 'output/ddb-import')

/** The data file of a PC, from `src/data/pcs/_index.ts`. */
async function pcFile(key: string): Promise<string> {
  if (!/^[a-z][a-z0-9_]*$/u.test(key)) throw new Error(`Not a PC key: ${key}`)
  const index = await readFile(path.join(ROOT, 'src/data/pcs/_index.ts'), 'utf8')
  const file = new RegExp(`^import ${key} from '\\./([a-z0-9-]+)\\.ts'$`, 'mu').exec(index)?.[1]
  if (!file) throw new Error(`No PC called ${key} in src/data/pcs/_index.ts`)
  return path.join(ROOT, 'src/data/pcs', `${file}.ts`)
}

/** An anonymous GET of the public character JSON: no cookies, no credentials. */
async function fetchSheet(url: string): Promise<unknown> {
  const response = await fetch(url, {
    credentials: 'omit',
    headers: { accept: 'application/json' },
  })
  const body = await response.json().catch(() => undefined)
  if (!response.ok && (body as { success?: unknown } | undefined)?.success !== false)
    throw new SheetUnavailable('missing', `D&D Beyond answered ${response.status}`)
  return body
}

function run(command: string, args: string[], input?: string) {
  return new Promise<{ code: number; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(command, args, { cwd: ROOT })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk: Buffer) => (stdout += chunk.toString('utf8')))
    child.stderr.on('data', (chunk: Buffer) => (stderr += chunk.toString('utf8')))
    child.on('error', reject)
    child.on('close', (code) => resolve({ code: code ?? 1, stdout, stderr }))
    child.stdin.end(input ?? '')
  })
}

/** Formats a data file's text as Oxfmt would in place, as the write-back saves it. */
export async function formatted(file: string, text: string): Promise<string> {
  const result = await run(
    path.join(ROOT, 'node_modules/.bin/oxfmt'),
    [`--stdin-filepath=${path.relative(ROOT, file)}`],
    text,
  )
  if (result.code !== 0) throw new Error(`oxfmt failed: ${result.stderr}`)
  return result.stdout
}

async function unifiedDiff(file: string, before: string, after: string): Promise<string> {
  if (before === after) return ''
  await mkdir(SCRATCH, { recursive: true })
  // Each draft its own pair of files: the review page can ask for two at once.
  const name = `${randomUUID()}.${path.basename(file)}`
  const old = path.join(SCRATCH, `before.${name}`)
  const next = path.join(SCRATCH, `after.${name}`)
  await writeFile(old, before)
  await writeFile(next, after)
  try {
    const { code, stdout, stderr } = await run('git', [
      'diff',
      '--no-index',
      '--no-color',
      '-U2',
      old,
      next,
    ])
    // `git diff --no-index` exits 1 when the files differ, as they do here.
    if (code !== 1) throw new Error(`git diff failed: ${stderr}`)
    const shown = path.relative(ROOT, file)
    return stdout
      .split('\n')
      .filter((line) => !/^(diff --git|index )/u.test(line))
      .join('\n')
      .replace(/^--- .*$/mu, `--- ${shown}`)
      .replace(/^\+\+\+ .*$/mu, `+++ ${shown} (draft)`)
  } finally {
    await rm(old, { force: true })
    await rm(next, { force: true })
  }
}

/**
 * The import draft of one PC. `sheet` stands in for the fetched JSON, e.g. a saved copy with a
 * changed level.
 */
export async function draftPcImport(
  key: string,
  options: { sheet?: unknown } = {},
): Promise<PcImportDraft> {
  const file = await pcFile(key)
  const source = await readFile(file, 'utf8')
  const record = readRecord(source) as Parameters<typeof draftImport>[0] & {
    name: string
    player?: string
    url?: string
  }
  const url = characterServiceUrl(record.url ?? '')
  if (!options.sheet && !url)
    throw new Error(
      `${record.name} has no D&D Beyond sheet link: set \`url\` to the sheet's dndbeyond.com/characters/<id> address.`,
    )
  let sheet
  try {
    sheet = parseSheetResponse(options.sheet ?? (await fetchSheet(url!)))
  } catch (error) {
    if (error instanceof SheetUnavailable && error.reason === 'private')
      throw new Error(
        `${record.name}'s D&D Beyond sheet is not public, so it cannot be read without signing in, and this import never signs in. Ask ${record.player ?? 'the player'} to open the sheet on D&D Beyond, choose Manage → Character Settings, and set Character Privacy to Public. Then run the import again. Leaving it Public lets later level-ups import too.`,
        { cause: error },
      )
    throw error
  }
  const draft = draftImport(record, readSheet(sheet), libraryCatalog())
  const after =
    draft.edits.length > 0 ? await formatted(file, applyRecordEdits(source, draft.edits)) : source
  return {
    ...draft,
    pc: { key, name: record.name, file: path.relative(ROOT, file) },
    diff: await unifiedDiff(file, source, after),
  }
}
