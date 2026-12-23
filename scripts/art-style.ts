/**
 * Prints one art style: its guide and the files of its reference pictures, for whoever generates
 * the next picture of that kind (Codex, or Claude driving Codex).
 *
 *   bun run art:style              lists the styles
 *   bun run art:style portrait     the guide and reference files as Markdown
 *   bun run art:style portrait --json
 *   bun run art:style illustration --vehicle little-purple --fetch
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import artStyles from '#/data/dm/art-styles'
import { artStyleReferences, type LibraryArtEntry } from '#/lib/art-styles'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { sourceText } from '#/lib/dm-prep-brief'
import { vehicleSpecs, weaponCount } from '#/lib/vehicle-view'

import { ORIGINAL_MEDIA_SOURCES } from './image-sources'
import { pullOriginals } from './media/originals'

const ROOT = path.resolve(import.meta.dirname, '..')
const CATALOG = path.join(ROOT, 'src/lib/published-library-catalog')

function libraryRecords(): LibraryArtEntry[] {
  return readdirSync(CATALOG)
    .filter((file) => file.endsWith('.json'))
    .flatMap(
      (file) => JSON.parse(readFileSync(path.join(CATALOG, file), 'utf8')) as LibraryArtEntry[],
    )
}

const originals = new Map(
  ORIGINAL_MEDIA_SOURCES.map((source) => [source.logicalSource, source.repositoryPath]),
)

function referenceFile(name: string, url: string) {
  const original = originals.get(url)
  if (!original) throw new Error(`Unregistered reference for ${name} at ${url}`)
  const file = path.join(ROOT, original)
  return { name, file, present: existsSync(file) }
}

function vehicleBrief(slug: string) {
  const ship = Object.values(SOURCE_REGISTRIES.vehicle).find((record) => record.slug === slug)
  if (!ship) throw new Error(`Unknown vehicle "${slug}"`)
  const art = ship.artReference
  return {
    name: ship.name,
    specs: vehicleSpecs(ship),
    armament: ship.armament.map((weapon) =>
      [weaponCount(weapon), weapon.mount, sourceText(weapon.deck)].filter(Boolean).join(', '),
    ),
    notes: sourceText(ship.notes),
    model: art?.model ? referenceFile('3D model in metres', art.model) : undefined,
    from: art && sourceText(art.from),
    guide: art?.guide.map(sourceText) ?? [],
    metres: art?.metres ?? {},
    views: art?.views.map((view) => referenceFile(view.description, view.url)) ?? [],
  }
}

/** Keep the subject's proportions separate from the examples that set the painting style. */
export function artStyleBrief(key: string, vehicle?: string) {
  const style = artStyles[key]
  if (!style) return undefined
  const references = artStyleReferences(style, libraryRecords()).flatMap((picture) =>
    picture ? [referenceFile(picture.name, picture.src)] : [],
  )
  return {
    key,
    name: style.name,
    use: style.use,
    canvas: style.canvas,
    guide: style.guide,
    references,
    vehicle: vehicle === undefined ? undefined : vehicleBrief(vehicle),
  }
}

function printPictures(pictures: ReturnType<typeof referenceFile>[]) {
  for (const { name, file, present } of pictures) {
    console.log(`- ${name} — ${file}${present ? '' : ' (add --fetch to retrieve this file)'}`)
  }
}

if (import.meta.main) {
  const {
    positionals: [key],
    values,
  } = parseArgs({
    allowPositionals: true,
    options: { vehicle: { type: 'string' }, json: { type: 'boolean' }, fetch: { type: 'boolean' } },
  })
  if (!key) {
    for (const [name, style] of Object.entries(artStyles)) console.log(`${name}\t${style.name}`)
    process.exit(0)
  }
  const brief = artStyleBrief(key, values.vehicle)
  if (!brief) {
    console.error(`No art style "${key}". Styles: ${Object.keys(artStyles).join(', ')}`)
    process.exit(1)
  }
  if (values.fetch) {
    const files = [...brief.references, ...(brief.vehicle?.views ?? [])]
    if (brief.vehicle?.model) files.push(brief.vehicle.model)
    const { edited, failed } = await pullOriginals(
      files.map(({ file }) => path.relative(ROOT, file)),
    )
    if (failed.length) throw new Error(failed.join('\n'))
    for (const file of edited) console.warn(`Keeping the locally edited reference at ${file}`)
    for (const reference of files) {
      if (!existsSync(reference.file)) throw new Error(`Missing reference ${reference.file}`)
      reference.present = true
    }
  }
  if (values.json) {
    console.log(JSON.stringify(brief, null, 2))
  } else {
    console.log(`# ${brief.name}\n\n${brief.use}\n`)
    console.log(`Canvas: ${brief.canvas.width}×${brief.canvas.height} px\n`)
    console.log(brief.guide.map((line) => `- ${line}`).join('\n'))
    console.log('\n## Reference pictures\n')
    printPictures(brief.references)
    const ship = brief.vehicle
    if (ship) {
      console.log(`\n## ${ship.name}\n`)
      if (ship.from) console.log(`Use this configuration from “${ship.from}” onward.\n`)
      console.log(ship.specs.map(({ label, value }) => `${label} ${value}`).join(' · '))
      for (const weapon of ship.armament) console.log(`- ${weapon}`)
      if (ship.notes) console.log(ship.notes)
      for (const line of ship.guide) console.log(`- ${line}`)
      for (const [label, value] of Object.entries(ship.metres))
        console.log(`- ${label} — ${value} m`)
      if (ship.model) printPictures([ship.model])
      if (ship.views.length) {
        console.log('\n## Scale and detail references\n')
        printPictures(ship.views)
      }
    }
  }
}
