import { Avatar } from '#/components/ui/avatar'
import { DEFAULT_AVATAR } from '#/definitions/media'
import type { PickablePc } from '#/lib/player-sheet-build'
import { cn } from '#/lib/utils'

/**
 * The first screen: tap who you play. The device remembers, so it only shows once. A character
 * without a build in the campaign data is shown, but has no sheet to open yet.
 */
export function Picker({
  pcs,
  onPick,
}: {
  pcs: readonly PickablePc[]
  onPick: (key: string) => void
}) {
  const waiting = pcs.filter((pc) => !pc.playable).map((pc) => pc.name)
  return (
    <div className="mx-auto grid max-w-[560px] gap-5 px-3 pt-7 pb-10 md:max-w-[880px] md:px-5">
      <div>
        <p className="text-muted-foreground text-[13px]">The Lost Hope</p>
        <h1 className="text-[26px] font-extrabold">Who are you playing?</h1>
        <p className="text-muted-foreground mt-1.5">
          Tap your character. This phone remembers, so you only do this once.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-5">
        {pcs.map((pc) => (
          <button
            key={pc.key}
            type="button"
            disabled={!pc.playable}
            onClick={() => onPick(pc.key)}
            className={cn(
              'bg-card grid min-h-[150px] justify-items-center gap-2 rounded-2xl border-2 px-2 py-4 text-center',
              pc.playable ? 'active:bg-accent cursor-pointer' : 'border-dashed opacity-55',
            )}
          >
            <Avatar
              src={pc.avatar ?? DEFAULT_AVATAR}
              sizes="84px"
              maxWidth={256}
              loading="eager"
              className="size-[84px] border-2"
            />
            <b className="text-[17px] leading-tight">{pc.name}</b>
            <span className="text-muted-foreground text-[13px]">
              {pc.playable ? pc.line : 'No sheet yet'}
            </span>
          </button>
        ))}
      </div>
      <p className="text-muted-foreground text-sm">
        Retired characters aren’t listed.
        {waiting.length
          ? ` ${listed(waiting)} ${waiting.length === 1 ? 'has' : 'have'} no sheet yet: their numbers aren’t in the campaign data.`
          : ''}
      </p>
    </div>
  )
}

const listed = (names: readonly string[]) =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
