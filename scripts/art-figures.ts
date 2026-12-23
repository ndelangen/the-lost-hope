import { existsSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

import { z } from 'zod'

const scale = z.object({
  scene_units: z.literal('metres'),
  figures: z.array(
    z.object({
      record: z.string(),
      height_m: z.number().positive(),
      blender_file: z.string().optional(),
      glb: z.string().optional(),
    }),
  ),
})

/** The artist's local rig pack owns the paths and scale. Never send these files to media sync. */
export function localFigures(
  directory = process.env.LOST_HOPE_HEROES ??
    path.join(homedir(), 'Documents', 'Codex', 'The Lost Hope - Heroes'),
) {
  const models = new Map<string, { file?: string; height: number }>()
  const manifest = path.join(directory, 'Scale.json')
  if (!existsSync(manifest)) return models
  try {
    const pack = scale.parse(JSON.parse(readFileSync(manifest, 'utf8')))
    for (const figure of pack.figures) {
      const file = [figure.blender_file, figure.glb]
        .filter(
          (name): name is string =>
            !!name &&
            !path.isAbsolute(name) &&
            !name.split(/[\\/]/).includes('..') &&
            /\.(blend|glb)$/.test(name),
        )
        .map((name) => path.resolve(directory, name))
        .find((candidate) => statSync(candidate, { throwIfNoEntry: false })?.isFile())
      models.set(figure.record, { file, height: figure.height_m })
    }
  } catch {
    console.warn(
      `Could not read the figure scale in metres at ${manifest}. Check the pack before posing.`,
    )
  }
  return models
}
