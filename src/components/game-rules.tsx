import { ContentRenderer } from '#/components/content-renderer'
import type { Content } from '#/definitions/content'

/** A betting game's rules as numbered steps, one per paragraph. */
export function GameRules({ rules }: { rules: Content }) {
  return (
    <ol className="grid list-decimal gap-2 pl-5">
      {rules.map((step, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- rule steps have no stable ids
        <li key={index}>
          <ContentRenderer content={[step]} />
        </li>
      ))}
    </ol>
  )
}
