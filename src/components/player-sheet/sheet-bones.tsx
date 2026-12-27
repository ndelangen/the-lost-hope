/** The widths of the rows of a list while it loads, so it reads as a list and not as a block. */
const ROWS = ['w-32', 'w-44', 'w-28', 'w-40', 'w-36'] as const

/**
 * The player sheet before it has loaded: its bars and where its parts will be, on the
 * sheet's own ground. It is in the page the server sends, so a player who comes back sees
 * their sheet's shape with the first frame, and it stays until the real one takes its place. It
 * holds nothing to tap and never moves.
 *
 * It only shows on a page marked as the sheet (`<html data-sheet>`): a device that hasn't been
 * given the code sees nothing of it.
 */
export function SheetBones() {
  return (
    <div
      aria-busy="true"
      className="sheet-bones bg-background min-h-dvh pt-[env(safe-area-inset-top)]"
    >
      <div className="sheet-plate sheet-plate-rule relative border-b pt-2 pb-2.5">
        <div className="mx-auto grid max-w-[560px] gap-2 px-3 md:max-w-[880px] md:px-5">
          <div className="flex min-h-[57px] items-center gap-2.5">
            <i className="sheet-bone size-[38px] rounded-full" />
            <span className="grid min-w-0 flex-1 gap-1 leading-tight">
              <i className="sheet-bone h-5 w-36 rounded-lg" />
              <i className="sheet-bone h-3 w-48 rounded-lg" />
              {/* Where the sheet says "Saved" once it is here. */}
              <output className="text-muted-foreground text-xs font-semibold">
                Loading your sheet…
              </output>
            </span>
          </div>
          <div className="flex gap-2">
            <i className="sheet-bone h-[67px] flex-1 rounded-2xl" />
            <i className="sheet-bone sheet-shield h-[67px] w-[60px]" />
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-[560px] gap-[18px] px-3 pt-3.5 md:max-w-[880px] md:px-5">
        <i className="sheet-bone h-[58px] rounded-2xl" />
        <i className="sheet-bone h-12 rounded-2xl" />
        {[0, 1].map((list) => (
          <div key={list} className="grid gap-2">
            <i className="sheet-bone h-4 w-24 rounded-lg" />
            <div className="bg-card divide-border divide-y overflow-hidden rounded-2xl border">
              {ROWS.slice(list * 2).map((width) => (
                <div key={width} className="flex min-h-11 items-center gap-2 px-2">
                  <i className="sheet-bone size-8 rounded-lg" />
                  <i className={`sheet-bone h-4 rounded-lg ${width}`} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="sheet-plate fixed inset-x-0 bottom-0 border-t pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex h-[62px] max-w-[560px] items-center px-1 md:max-w-[880px] md:px-5">
          {[0, 1, 2, 3].map((tab) => (
            <span key={tab} className="grid flex-1 place-items-center gap-1.5">
              <i className="sheet-bone size-6 rounded-md" />
              <i className="sheet-bone h-2.5 w-12 rounded-lg" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
