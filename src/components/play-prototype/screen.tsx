import { Backpack, BedDouble, Sparkle, Sword } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import { RuleExplanation } from '#/components/rule-term'
import { items, pcs, pcStatLine } from '#/lib/campaign'
import { loadAllEquipment } from '#/lib/library-equipment'
import { loadAllMagicItems } from '#/lib/library-magic-items'
import {
  deathSave,
  dropToOneInstead,
  endConcentration,
  heal,
  hpAfterDamage,
  keepConcentration,
  PLAY_TABS,
  setTemp,
  takeDamage,
  undoDeath,
  usesLeft,
  type Change,
  type PlayEffect,
  type PlayState,
  type PlayTab,
} from '#/lib/play-prototype'
import { buildCatalogue, type CatalogueEntry } from '#/lib/play-prototype-catalogue'
import { playableKeys, sheetFor, startingState, type Sheet } from '#/lib/play-prototype-sheet'
import { termTexts } from '#/lib/play-prototype-terms'
import { CONDITION_KEYS, ruleRef, rules, type RuleKey } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { BagTab } from './bag-tab'
import { ConcentrationBar } from './concentration-bar'
import { FightTab } from './fight-tab'
import { HpPad } from './hp-pad'
import { Picker, type PickerPc } from './picker'
import { RestTab } from './rest-tab'
import { SheetHeader } from './sheet-header'
import { SpellsTab } from './spells-tab'
import { StatusBanner } from './status-banner'
import type { TabProps } from './tab-props'
import { TermsProvider } from './terms'
import { UndoToast } from './undo-toast'
import { usePlayStore } from './use-play-store'

const TAB_LABELS: Record<PlayTab, { label: string; icon: ReactNode }> = {
  fight: { label: 'Fight', icon: <Sword aria-hidden /> },
  spells: { label: 'Spells', icon: <Sparkle aria-hidden /> },
  bag: { label: 'Bag', icon: <Backpack aria-hidden /> },
  rest: { label: 'Rest', icon: <BedDouble aria-hidden /> },
}

const CONDITIONS = CONDITION_KEYS.map((key) => ({ key, name: rules[key].name }))

/** How long the undo toast stays. */
const TOAST_MS = 9000

const toTop = () => window.scrollTo({ top: 0 })

/** What just changed, with the state from before it so the player can take it back. */
type Toast = { message: string; previous?: PlayState }

/** The characters a player can be: everyone still at the table. */
function pickerPcs(): PickerPc[] {
  return Object.entries(pcs)
    .filter(([, pc]) => pc.status !== 'retired')
    .map(([key, pc]) => ({ key, name: pc.name, line: pcStatLine(pc), avatar: pc.avatar }))
    .toSorted((left, right) => left.name.localeCompare(right.name))
}

/** Every item a bag can hold. The library's books load once, after the sheet is on screen. */
function useCatalogue(enabled: boolean) {
  const [catalogue, setCatalogue] = useState<readonly CatalogueEntry[]>()
  useEffect(() => {
    if (!enabled) return
    let current = true
    void Promise.all([loadAllEquipment(), loadAllMagicItems()]).then(([equipment, magicItems]) => {
      if (current) setCatalogue(buildCatalogue(items, equipment, magicItems))
    })
    return () => {
      current = false
    }
  }, [enabled])
  return catalogue
}

/**
 * The player sheet prototype: pick your character once, then play them from a phone. The sheet
 * keeps count; the dice stay on the table. State lives on this device only.
 */
export function PlayPrototypeScreen() {
  const [store, updateStore] = usePlayStore()
  const [note, setNote] = useState<string>()
  const playable = useMemo(() => playableKeys(), [])
  const sheet = useMemo(() => (store?.pc ? sheetFor(store.pc) : undefined), [store?.pc])
  const stored = sheet ? store?.sheets[sheet.key] : undefined
  const state = useMemo(
    () => (sheet ? { ...startingState(sheet), ...stored } : undefined),
    [sheet, stored],
  )

  return (
    <div className="bg-background text-foreground min-h-dvh text-base leading-snug">
      <p className="bg-amber-400 px-2 py-[3px] text-center text-xs font-bold tracking-wide text-stone-900">
        Prototype: state stays on this device, not synced
      </p>
      {!store ? (
        <p className="text-muted-foreground p-6">Loading your sheet…</p>
      ) : sheet && state ? (
        <PlaySheet
          sheet={sheet}
          state={state}
          onChange={(next) =>
            updateStore((current) => ({
              ...current,
              sheets: { ...current.sheets, [sheet.key]: next },
            }))
          }
          onSwitch={() => updateStore((current) => ({ ...current, pc: null }))}
        />
      ) : (
        <Picker
          pcs={pickerPcs()}
          note={note}
          onPick={(key) => {
            if (!playable.includes(key)) {
              const names = playable.map((playableKey) => pcs[playableKey as keyof typeof pcs].name)
              setNote(
                `Only ${names.join(' and ')}’s sheet is built in this prototype. Tap ${names.join(' or ')}.`,
              )
              return
            }
            setNote(undefined)
            updateStore((current) => ({ ...current, pc: key }))
          }}
        />
      )}
    </div>
  )
}

/** One character's sheet: the header that is always in reach, the tab showing, and the tab bar. */
function PlaySheet({
  sheet,
  state,
  onChange,
  onSwitch,
}: {
  sheet: Sheet
  state: PlayState
  onChange: (state: PlayState) => void
  onSwitch: () => void
}) {
  const [padOpen, setPadOpen] = useState(false)
  const [open, setOpen] = useState<string>()
  const [choosing, setChoosing] = useState(false)
  const [afterRest, setAfterRest] = useState(false)
  const [toast, setToast] = useState<Toast>()
  const catalogue = useCatalogue(true)
  const terms = useMemo(() => termTexts(sheet), [sheet])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(undefined), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const act: TabProps['act'] = (change, options) => {
    const next = change(state)
    if (next.state === state && !next.said) return
    if (!options?.keepOpen) setOpen(undefined)
    setToast({
      message: next.said,
      ...(next.state === state ? {} : { previous: state }),
    })
    if (next.state !== state) onChange(next.state)
  }
  const quiet: TabProps['quiet'] = (change) => {
    const next = change(state)
    if (next !== state) onChange(next)
  }
  const onOpen = useCallback(
    (id: string) => setOpen((current) => (current === id ? undefined : id)),
    [],
  )
  /** A change from the HP pad, which closes behind it. */
  const fromPad = (change: Change) => {
    setPadOpen(false)
    act(() => change)
    // Dropping to 0 HP is the one thing that can't wait: bring the death saves into view.
    if (state.hp > 0 && change.state.hp === 0) toTop()
  }
  const showTab = (tab: PlayTab) => {
    setOpen(undefined)
    setChoosing(false)
    setAfterRest(false)
    quiet((current) => ({ ...current, tab }))
    toTop()
  }

  const describeEffect = (effect: PlayEffect): ReactNode => {
    const about = effect.about
    if (about?.kind === 'condition' && about.key in rules)
      return <RuleExplanation rule={ruleRef(about.key as RuleKey)} />
    if (about?.kind === 'spell') {
      const spell = sheet.sheetSpells[about.key]
      return spell ? (
        <ContentRenderer content={spell.entry.text.slice(0, 1)} className="text-[15px]" />
      ) : null
    }
    if (about?.kind === 'ability') {
      const ability = sheet.usable.find((candidate) => candidate.key === about.key)
      return ability ? (
        <p>
          <AbilityTextView text={ability.text} block={sheet.block} />
        </p>
      ) : null
    }
    return null
  }

  const tab: TabProps = { sheet, state, open, onOpen, act, quiet }
  const dropToOne =
    sheet.dropToOne && usesLeft(state, sheet, sheet.dropToOne) > 0
      ? sheet.limited[sheet.dropToOne]
      : undefined
  const down = state.dead || state.stable || Boolean(state.dying)

  return (
    // Remounting on a tab change closes whatever rule word was open on the tab left behind.
    <TermsProvider key={state.tab} texts={terms}>
      <SheetHeader
        name={sheet.name}
        line={sheet.line}
        avatar={sheet.avatar}
        hp={state.hp}
        maxHp={sheet.maxHp}
        temp={state.temp}
        ac={sheet.ac}
        armor={sheet.armor}
        padOpen={padOpen}
        onTogglePad={() => {
          setPadOpen((value) => !value)
          if (!padOpen) toTop()
        }}
        onSwitch={() => {
          setPadOpen(false)
          setOpen(undefined)
          onSwitch()
        }}
      >
        {padOpen ? (
          <HpPad
            hp={state.hp}
            maxHp={sheet.maxHp}
            temp={state.temp}
            afterDamage={(amount) => hpAfterDamage(state, amount)}
            disabled={state.dead}
            onDamage={(amount) => fromPad(takeDamage(state, sheet, amount))}
            onHeal={(amount) => fromPad(heal(state, sheet, amount))}
            onTemp={(amount) => fromPad(setTemp(state, amount))}
            onClearTemp={() => fromPad(setTemp(state, 0))}
          />
        ) : null}
        {state.concentration ? (
          <ConcentrationBar
            spell={sheet.sheetSpells[state.concentration.spell]?.name ?? state.concentration.spell}
            check={state.concentrationCheck}
            conSave={sheet.conSave}
            onEnd={() => act((current) => endConcentration(current, sheet, false))}
            onKeep={() => quiet(keepConcentration)}
            onLose={() => act((current) => endConcentration(current, sheet, true))}
          />
        ) : null}
      </SheetHeader>

      <main className="mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-[18px] px-3 pt-3.5 pb-[120px] md:max-w-[880px] md:grid-cols-2 md:items-start md:gap-x-6 md:px-5">
        {down ? (
          <div className="grid gap-2.5 md:col-span-2">
            <StatusBanner
              dying={state.dying}
              stable={state.stable}
              dead={state.dead}
              dropToOne={dropToOne?.name}
              onRoll={(roll) => act((current) => deathSave(current, roll))}
              onDropToOne={() =>
                act((current) => dropToOneInstead(current, sheet, sheet.dropToOne!))
              }
              onUndoDeath={() => act(undoDeath)}
            />
          </div>
        ) : null}
        {state.tab === 'fight' ? (
          <FightTab {...tab} conditions={CONDITIONS} describeEffect={describeEffect} />
        ) : state.tab === 'spells' ? (
          <SpellsTab
            {...tab}
            choosing={choosing}
            afterRest={afterRest}
            onChoosing={(value) => {
              setChoosing(value)
              setAfterRest(false)
              setOpen(undefined)
              if (!value) toTop()
            }}
          />
        ) : state.tab === 'bag' ? (
          <BagTab {...tab} catalogue={catalogue} />
        ) : (
          <RestTab
            {...tab}
            onLongRest={() => {
              setChoosing(true)
              setAfterRest(true)
              toTop()
            }}
            onReset={() => {
              setToast(undefined)
              setOpen(undefined)
              setPadOpen(false)
              setChoosing(false)
              onChange(startingState(sheet))
              toTop()
            }}
          />
        )}
      </main>

      {toast ? (
        <UndoToast
          message={toast.message}
          onUndo={
            toast.previous
              ? () => {
                  onChange(toast.previous!)
                  setToast(undefined)
                }
              : undefined
          }
        />
      ) : null}

      <nav className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-[560px] grid-cols-4 px-1 md:max-w-[880px] md:px-5">
          {PLAY_TABS.map((key) => (
            <button
              key={key}
              type="button"
              aria-current={state.tab === key ? 'page' : undefined}
              onClick={() => showTab(key)}
              className={cn(
                'grid h-[62px] cursor-pointer place-items-center content-center gap-0.5 border-t-[3px] border-transparent text-center text-xs font-bold [&_svg]:size-6',
                state.tab === key ? 'border-t-primary text-foreground' : 'text-muted-foreground',
              )}
            >
              {TAB_LABELS[key].icon}
              {TAB_LABELS[key].label}
            </button>
          ))}
        </div>
      </nav>
    </TermsProvider>
  )
}
