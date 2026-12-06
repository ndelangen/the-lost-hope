import { Link } from '@tanstack/react-router'
import { ArrowRight, EyeOff, Star } from 'lucide-react'

import { TONE_TEXT } from '#/components/player-sheet/tones'
import { Avatar } from '#/components/ui/avatar'
import type { PartyRow } from '#/lib/dm-party'
import { cn } from '#/lib/utils'

const HP_BAR = { fine: 'bg-emerald-500', hurt: 'bg-amber-500', critical: 'bg-red-500' } as const

/** The party at a glance on the dashboard: each PC links to their row on the players screen. */
export function PartyStrip({ rows }: { rows: readonly PartyRow[] }) {
  return (
    <section aria-labelledby="party-strip" className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="party-strip" className="text-xl font-bold">
          Players
        </h2>
        <Link
          to="/dm/players"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
        >
          Sheets, effects and treasure <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
        {rows.map((row) => (
          <li key={row.pc}>
            <Link
              to="/dm/players"
              search={{ pc: row.pc }}
              className="border-border bg-card hover:bg-muted flex h-full items-center gap-2 rounded-xl border px-2.5 py-2"
            >
              {row.avatar ? (
                <Avatar src={row.avatar} sizes="32px" maxWidth={64} className="size-8" />
              ) : null}
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="flex items-center gap-1.5 text-sm">
                  <b className="truncate font-semibold">{row.name}</b>
                  {row.status === 'ready' && row.view.inspiration ? (
                    <Star
                      aria-label="Heroic Inspiration"
                      className="size-3.5 shrink-0 fill-yellow-400 text-yellow-500"
                    />
                  ) : null}
                </span>
                {row.status === 'ready' ? (
                  <>
                    <span className="bg-muted h-1 overflow-hidden rounded-full">
                      <span
                        className={cn('block h-full rounded-full', HP_BAR[row.view.hpLevel])}
                        style={{ width: `${row.view.hpPercent}%` }}
                      />
                    </span>
                    <span className="text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs tabular-nums">
                      <span>
                        <b className="text-foreground">{row.view.hp}</b>/{row.view.maxHp}
                      </span>
                      {row.view.down ? (
                        <b className={TONE_TEXT.hurt}>
                          {row.view.down === 'dying'
                            ? 'Dying'
                            : row.view.down === 'stable'
                              ? 'Stable'
                              : 'Dead'}
                        </b>
                      ) : null}
                      {row.view.exhaustion ? (
                        <span className={TONE_TEXT.cond}>Exh. {row.view.exhaustion}</span>
                      ) : null}
                      {row.view.effects.some((effect) => effect.hidden) ? (
                        <span className="inline-flex items-center gap-0.5">
                          <EyeOff aria-hidden className="size-3" />
                          {row.view.effects.filter((effect) => effect.hidden).length} hidden
                        </span>
                      ) : null}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground text-xs">
                    {row.status === 'loading' ? 'Loading…' : 'No sheet yet'}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
