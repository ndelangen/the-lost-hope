import { execFileSync } from 'node:child_process'

/**
 * Names this build: the commit it is made from. The page's code and the play packs both carry it,
 * so an open sheet can tell that a pack comes from another release.
 */
export const buildId = () => {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return process.env.COMMIT_REF ?? 'unknown'
  }
}
