import { Check, CircleHelp, CloudOff } from 'lucide-react'
import type { ReactNode } from 'react'

import { HP_CONTROLS, type PlaySettings } from '#/lib/play-prototype-settings'
import { cn } from '#/lib/utils'

import { BottomSheet } from './bottom-sheet'
import { PlayButton } from './controls'

const GROUP_TITLE = 'text-muted-foreground text-xs font-bold tracking-wider uppercase'
const ROW =
  'bg-card flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-1.5 text-left'

/**
 * Your settings: how the sheet works for you, remembered on this device. Under them, set apart,
 * the prototype's tools that stand in for the DM and the network.
 */
export function SettingsSheet({
  settings,
  onChange,
  onClose,
  prototypeTools,
}: {
  settings: PlaySettings
  onChange: (setting: Partial<PlaySettings>) => void
  onClose: () => void
  /** Prototype-only controls, shown as their own group at the bottom. */
  prototypeTools: ReactNode
}) {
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
        {HP_CONTROLS.map((control) => {
          const on = settings.hpControl === control.key
          return (
            <button
              key={control.key}
              type="button"
              aria-pressed={on}
              onClick={() => onChange({ hpControl: control.key })}
              className={cn(
                'bg-card flex min-h-[56px] w-full cursor-pointer items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-left',
                on && 'border-primary',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'border-input mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2',
                  on && 'border-primary bg-primary text-primary-foreground',
                )}
              >
                <Check strokeWidth={3} className={cn('size-4', !on && 'invisible')} />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block leading-tight">{control.label}</b>
                <small className="text-muted-foreground mt-0.5 block text-[13px] leading-snug">
                  {control.description}
                </small>
              </span>
            </button>
          )
        })}
      </section>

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

      <section className="grid gap-2 rounded-2xl border-2 border-dashed border-amber-400/70 p-2.5">
        <h3 className="text-xs font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
          Prototype tools
        </h3>
        {prototypeTools}
      </section>
    </BottomSheet>
  )
}

/** One on/off setting: what it is, what it does for you right now, and its switch. */
export function SwitchRow({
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
          on ? 'border-primary bg-primary justify-end' : 'border-input justify-start',
        )}
      >
        <i className={cn('block size-5 rounded-full', on ? 'bg-primary-foreground' : 'bg-input')} />
      </span>
    </button>
  )
}

/**
 * Prototype-only: what the DM and the network do in the real app, faked from the player's side
 * so a reviewer can see what happens.
 */
export function PrototypeTools({
  dmSamples,
  offline,
  onOffline,
  onReset,
}: {
  /** The DM's side, as buttons: put an effect on you, exhaust you, end their effects. */
  dmSamples: readonly { label: string; disabled?: boolean; onPress: () => void }[]
  offline: boolean
  onOffline: (offline: boolean) => void
  onReset: () => void
}) {
  return (
    <>
      <p className="text-muted-foreground text-[13px]">
        Not part of the real app. There your DM does these from their side; here you fake it to see
        what happens on your sheet.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {dmSamples.map((sample) => (
          <PlayButton
            key={sample.label}
            size="sm"
            disabled={sample.disabled}
            onClick={sample.onPress}
          >
            {sample.label}
          </PlayButton>
        ))}
      </div>
      <SwitchRow
        icon={<CloudOff aria-hidden className="size-5 shrink-0" />}
        label="Pretend offline"
        description="Changes you make count as not saved yet, at the top of your sheet, until you switch this off."
        on={offline}
        onToggle={() => onOffline(!offline)}
      />
      <p className="text-[13px]">
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer border-b-[1.5px] border-dotted border-current"
        >
          Reset prototype
        </button>{' '}
        <span className="text-muted-foreground">puts your sheet back to the start.</span>
      </p>
    </>
  )
}
