import { Check, CircleHelp, Sparkle, Sun } from 'lucide-react'
import type { ReactNode } from 'react'

import { ANIMATIONS, phoneSays } from '#/lib/player-sheet-motion'
import { HP_CONTROLS, type PlaySettings } from '#/lib/player-sheet-settings'
import { cn } from '#/lib/utils'

import { BottomSheet } from './bottom-sheet'
import { PlayButton } from './controls'
import { HomeScreenSection } from './home-screen-section'
import { usePhoneReducesMotion } from './motion'
import { canStayAwake } from './use-awake'

const GROUP_TITLE = 'text-muted-foreground text-xs font-bold tracking-wider uppercase'
const ROW =
  'bg-card flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-1.5 text-left'

/** Your settings: how the sheet works for you, remembered on this device. */
export function SettingsSheet({
  settings,
  onChange,
  onClose,
}: {
  settings: PlaySettings
  onChange: (setting: Partial<PlaySettings>) => void
  onClose: () => void
}) {
  const phoneReduces = usePhoneReducesMotion()
  return (
    <BottomSheet label="Settings" onClose={onClose}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] leading-tight font-extrabold">Settings</h2>
          <p className="text-muted-foreground text-[13px]">
            Set the sheet up the way you like it. This device remembers your choices.
          </p>
        </div>
        <PlayButton size="sm" variant="primary" onClick={onClose}>
          Done
        </PlayButton>
      </div>

      <section className="grid gap-1.5">
        <h3 className={GROUP_TITLE}>How you change HP</h3>
        <p className="text-muted-foreground -mt-1 text-[13px]">
          Your hit points change several times a round. Pick where you want the keypad.
        </p>
        {HP_CONTROLS.map((control) => (
          <ChoiceRow
            key={control.key}
            label={control.label}
            description={control.description}
            on={settings.hpControl === control.key}
            onPick={() => onChange({ hpControl: control.key })}
          />
        ))}
      </section>

      <section className="grid gap-1.5">
        <h3 className={GROUP_TITLE}>Animations</h3>
        <p className="text-muted-foreground -mt-1 text-[13px]">
          How much the sheet moves when you tap, cast or take a hit.
        </p>
        {ANIMATIONS.map((choice) => (
          <ChoiceRow
            key={choice.key}
            label={choice.label}
            // Following the phone says what the phone asks for right now.
            description={choice.key === 'phone' ? phoneSays(phoneReduces) : choice.description}
            on={settings.animations === choice.key}
            onPick={() => onChange({ animations: choice.key })}
          />
        ))}
      </section>

      <section className="grid gap-1.5">
        <h3 className={GROUP_TITLE}>Spell slots</h3>
        <SwitchRow
          icon={<Sparkle aria-hidden className="size-5 shrink-0" />}
          label="Keep your spell slots in view"
          description={
            settings.stickySlots
              ? 'On: they stay under your HP while you scroll through Combat.'
              : 'Off: they scroll away with the rest of Combat.'
          }
          on={settings.stickySlots}
          onToggle={() => onChange({ stickySlots: !settings.stickySlots })}
        />
      </section>

      {canStayAwake() ? (
        <section className="grid gap-1.5">
          <h3 className={GROUP_TITLE}>Screen</h3>
          <SwitchRow
            icon={<Sun aria-hidden className="size-5 shrink-0" />}
            label="Keep the screen on"
            description={
              settings.awake
                ? 'On: your phone doesn’t lock while the sheet is open. It uses more battery.'
                : 'Off: your phone locks by itself, as usual.'
            }
            on={settings.awake}
            onToggle={() => onChange({ awake: !settings.awake })}
          />
        </section>
      ) : null}

      <section className="grid gap-1.5">
        <h3 className={GROUP_TITLE}>Help</h3>
        <SwitchRow
          icon={<CircleHelp aria-hidden className="size-5 shrink-0" />}
          label="Help and explanations"
          description={
            settings.help
              ? 'On: you get hints, rule words you can tap and the why behind a warning.'
              : 'Off: you get the numbers and buttons only.'
          }
          on={settings.help}
          onToggle={() => onChange({ help: !settings.help })}
        />
      </section>

      <HomeScreenSection />
    </BottomSheet>
  )
}

/** One on/off setting: what it is, what it does for you right now, and its switch. */
function SwitchRow({
  icon,
  label,
  description,
  on,
  onToggle,
}: {
  icon: ReactNode
  label: string
  description: string
  on: boolean
  onToggle: () => void
}) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onToggle} className={ROW}>
      {icon}
      <span className="min-w-0 flex-1">
        <b className="block leading-tight">{label}</b>
        <small className="text-muted-foreground block text-[13px]">{description}</small>
      </span>
      <span
        aria-hidden
        className={cn(
          'flex h-7 w-12 shrink-0 items-center rounded-full border-2 px-0.5',
          on ? 'border-primary bg-primary' : 'border-input',
        )}
      >
        <i
          className={cn(
            'sheet-thumb block size-5 rounded-full',
            on ? 'bg-primary-foreground' : 'bg-input',
          )}
        />
      </span>
    </button>
  )
}

/** One of a few choices where exactly one is picked: what it is, and what it does for you. */
function ChoiceRow({
  label,
  description,
  on,
  onPick,
}: {
  label: string
  description: string
  on: boolean
  onPick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      className={cn(
        'bg-card flex min-h-[56px] w-full cursor-pointer items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-left',
        on && 'border-primary',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'border-input mt-0.5 grid size-6 shrink-0 rounded-full border-2',
          on && 'border-primary',
        )}
      >
        {/* The mark of the choice that is picked: it seats itself in the ring. */}
        <Check
          strokeWidth={3}
          className="sheet-pick bg-primary text-primary-foreground -m-0.5 size-6 rounded-full p-1"
        />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block leading-tight">{label}</b>
        <small className="text-muted-foreground mt-0.5 block text-[13px] leading-snug">
          {description}
        </small>
      </span>
    </button>
  )
}
