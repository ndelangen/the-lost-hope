/**
 * Prints one art style: its guide and the files of its reference pictures, for whoever generates
 * the next picture of that kind (Codex, or Claude driving Codex).
 *
 *   bun run art:style              lists the styles
 *   bun run art:style portrait     the guide and reference files as Markdown
 *   bun run art:style portrait --json
 *   bun run art:style illustration --vehicle little-purple --vehicle caves-of-steel-subship --fetch
 *   bun run art:style illustration --cast pc:jim --portrait-day 20
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import artStyles from '#/data/dm/art-styles'
import { DEFAULT_AVATAR } from '#/definitions/media'
import { artStyleReferences, type LibraryArtEntry } from '#/lib/art-styles'
import { eventMarkVisual, resolveRef } from '#/lib/campaign'
import { PLAYER_VISIBLE_KEYS, SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { resolveSourceRef } from '#/lib/dm-campaign'
import { sourceText } from '#/lib/dm-prep-brief'
import { vehicleSpecs, weaponCount } from '#/lib/vehicle-view'

import { localFigures } from './art-figures'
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
  const entry = Object.entries(SOURCE_REGISTRIES.vehicle).find(([, ship]) => ship.slug === slug)
  if (!entry) throw new Error(`Unknown vehicle "${slug}"`)
  const [key, ship] = entry
  const art = ship.artReference
  const hull = ship.size ?? art?.estimatedHull
  return {
    slug,
    name: ship.name,
    dmOnly: !PLAYER_VISIBLE_KEYS.vehicle.has(key),
    hull: hull && {
      length: hull.length,
      beam: hull.beam,
      source: ship.size ? 'recorded' : 'estimated',
    },
    specs: vehicleSpecs(ship),
    armament: ship.armament.map((weapon) =>
      [weaponCount(weapon), weapon.mount, sourceText(weapon.deck)].filter(Boolean).join(', '),
    ),
    notes: sourceText(ship.notes),
    model: art?.model ? referenceFile('3D model in metres', art.model) : undefined,
    from: art?.from && sourceText(art.from),
    guide: art?.guide.map(sourceText) ?? [],
    metres: art?.metres ?? {},
    views: art?.views.map((view) => referenceFile(view.description, view.url)) ?? [],
  }
}

function compareHulls(ships: ReturnType<typeof vehicleBrief>[]) {
  const known = ships.flatMap(({ name, hull }) => (hull ? [{ name, ...hull }] : []))
  if (known.length < 2) return []
  const shortest = known.reduce((a, b) => (a.length <= b.length ? a : b))
  return known
    .filter((ship) => ship !== shortest)
    .map((ship) => {
      const ratio = (ship.length / shortest.length).toFixed(2)
      const estimated = ship.source === 'estimated' || shortest.source === 'estimated'
      return `${ship.name} is ${ratio} times the length of ${shortest.name} at model scale${estimated ? ' (estimated)' : ''}.`
    })
}

function castBrief(cast: string, day?: number, directory?: string) {
  const figures = localFigures(directory)
  const records = cast.split(',').map((record) => record.trim())
  if (new Set(records).size !== records.length) throw new Error('Duplicate character in --cast')
  return records.map((record) => {
    const [ref, key, extra] = record.split(':')
    if ((ref !== 'pc' && ref !== 'npc' && ref !== 'beast') || !key || extra !== undefined)
      throw new Error(`Expected pc:key, npc:key or beast:key in --cast, got "${record}"`)
    const of = { ref, key } as const
    const subject = resolveSourceRef(of)
    if (!subject) throw new Error(`Unknown character "${record}"`)
    const player = resolveRef(of)
    const visual =
      day !== undefined && ref === 'pc'
        ? eventMarkVisual({ mark: { type: 'avatar', of }, day })
        : undefined
    const url = visual?.type === 'avatar' ? visual.url : subject.avatar
    const name = subject.name
    const portrait =
      url && url !== DEFAULT_AVATAR && originals.has(url) ? referenceFile(name, url) : undefined
    const model = figures.get(record)
    const recorded = player?.kind === 'pc' ? player.data.height : undefined
    const height = recorded ?? model?.height
    const scale =
      height === undefined
        ? undefined
        : { metres: height, source: recorded ? 'recorded' : 'estimated' }
    return { record, name, dmOnly: !player, portrait, model: model?.file, scale }
  })
}

type ArtOptions = {
  vehicles?: string[]
  cast?: string
  portraitDay?: number
  figuresDirectory?: string
}

/** Keep subjects and their dimensions separate from the examples that set the painting style. */
export function artStyleBrief(key: string, options: ArtOptions = {}) {
  const style = artStyles[key]
  if (!style) return undefined
  const { vehicles: slugs = [], cast, portraitDay, figuresDirectory } = options
  if (new Set(slugs).size !== slugs.length) throw new Error('Duplicate vehicle in --vehicle')
  const vehicles = slugs.map(vehicleBrief)
  if (portraitDay !== undefined && (!cast || !Number.isSafeInteger(portraitDay) || portraitDay < 1))
    throw new Error('Use --portrait-day with --cast and a positive campaign day')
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
    cast: cast === undefined ? undefined : castBrief(cast, portraitDay, figuresDirectory),
    portraitDay,
    vehicles,
    hullComparisons: compareHulls(vehicles),
  }
}

export function briefFiles(brief: NonNullable<ReturnType<typeof artStyleBrief>>) {
  const files = [...brief.references]
  for (const member of brief.cast ?? []) if (member.portrait) files.push(member.portrait)
  for (const ship of brief.vehicles) {
    files.push(...ship.views)
    if (ship.model) files.push(ship.model)
  }
  return files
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
    options: {
      vehicle: { type: 'string', multiple: true },
      cast: { type: 'string' },
      'portrait-day': { type: 'string' },
      json: { type: 'boolean' },
      fetch: { type: 'boolean' },
    },
  })
  if (!key) {
    for (const [name, style] of Object.entries(artStyles)) console.log(`${name}\t${style.name}`)
    process.exit(0)
  }
  const brief = artStyleBrief(key, {
    vehicles: values.vehicle,
    cast: values.cast,
    portraitDay: values['portrait-day'] === undefined ? undefined : Number(values['portrait-day']),
  })
  if (!brief) {
    console.error(`No art style "${key}". Styles: ${Object.keys(artStyles).join(', ')}`)
    process.exit(1)
  }
  if (values.fetch) {
    const files = briefFiles(brief)
    const { edited, failed } = await pullOriginals([
      ...new Set(files.map(({ file }) => path.relative(ROOT, file))),
    ])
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
    if (brief.cast) {
      console.log('\n## Cast in shot order\n')
      if (brief.portraitDay) console.log(`Portraits for campaign day ${brief.portraitDay}\n`)
      for (const { name, record, portrait, model, scale, dmOnly } of brief.cast) {
        console.log(`### ${name} (${record})\n`)
        if (dmOnly)
          console.log('- DM only. Keep this character out of player artwork until revealed.')
        if (portrait) printPictures([portrait])
        else console.log('- No registered portrait. Check the character record.')
        if (scale) console.log(`- Standing height ${scale.metres.toFixed(2)} m (${scale.source})`)
        if (model) console.log(`- Pose in metres and render a reference — ${model}`)
        else console.log('- No local rig found. Use an approved view or the portrait.')
        console.log()
      }
    }
    console.log('\n## House style examples\n')
    printPictures(brief.references)
    if (brief.hullComparisons.length) {
      console.log('\n## Hull lengths in the same scene\n')
      for (const line of brief.hullComparisons) console.log(`- ${line}`)
    }
    for (const ship of brief.vehicles) {
      console.log(`\n## ${ship.name}\n`)
      if (ship.dmOnly)
        console.log('DM only. Keep this vessel out of player artwork until revealed.')
      if (ship.from) console.log(`Use this configuration from “${ship.from}” onward.\n`)
      console.log(ship.specs.map(({ label, value }) => `${label} ${value}`).join(' · '))
      if (ship.hull?.source === 'estimated')
        console.log(
          `- Estimated hull for staging only · ${ship.hull.length} m long × ${ship.hull.beam} m wide`,
        )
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
