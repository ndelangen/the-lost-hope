import { Avatar } from '#/components/ui/avatar'
import { DEFAULT_AVATAR } from '#/definitions/media'
import type { PickablePc } from '#/lib/play-pickable'

/**
 * The first screen: tap who you play. The device remembers, so it only shows once. Only characters
 * with a sheet are listed.
 */
export function Picker({
  pcs,
  onPick,
}: {
  pcs: readonly PickablePc[]
  onPick: (key: string) => void
}) {
  return (
    <div className="mx-auto grid max-w-[560px] gap-5 px-3 pt-7 pb-10 md:max-w-[880px] md:px-5">
      <div>
        <p className="text-muted-foreground text-[13px]">The Lost Hope</p>
        <h1 className="text-[26px] font-extrabold">Who are you playing?</h1>
        <p className="text-muted-foreground mt-1.5">
          Tap your character. This phone remembers, so you only do this once.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {pcs.map((pc) => (
          <button
            key={pc.key}
            type="button"
            onClick={() => onPick(pc.key)}
            className="bg-card active:bg-accent grid min-h-[150px] cursor-pointer justify-items-center gap-2 rounded-2xl border-2 px-2 py-4 text-center"
          >
            <Avatar
              src={pc.avatar ?? DEFAULT_AVATAR}
              sizes="84px"
              maxWidth={256}
              loading="eager"
              className="size-[84px] border-2"
            />
            <b className="text-[17px] leading-tight">{pc.name}</b>
            <span className="text-muted-foreground text-[13px]">{pc.line}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
