import { getRouteApi } from '@tanstack/react-router'
import { Backpack, BedDouble, Heart, MessagesSquare, SlidersHorizontal, Swords } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import { RuleExplanation } from '#/components/rule-term'
import type { PrintedStatBlock } from '#/definitions/stat-block'
import { items, pcs } from '#/lib/campaign'
import { loadAllEquipment } from '#/lib/library-equipment'
import { loadAllMagicItems } from '#/lib/library-magic-items'
import { loadMonsterPrinting } from '#/lib/load-monster'
import type { OwnedCreature } from '#/lib/owned-creature'
import { ownedCreatureOf } from '#/lib/owned-creatures'
import {
  conditionsOf,
  deathSave,
  dropToOneInstead,
  endConcentration,
  endEffect,
  heal,
  hpAfterDamage,
  keepConcentration,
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
import { companionBlock } from '#/lib/play-prototype-companion'
import { remember, undoTo, type HistoryEntry } from '#/lib/play-prototype-history'
import {
  resolveDesignOptions,
  type DesignKey,
  type DesignOptions,
} from '#/lib/play-prototype-options'
import { remindersFor, type PlayReminder, type PlayTrigger } from '#/lib/play-prototype-reminders'
import { bonusNow, rollNotes } from '#/lib/play-prototype-rolls'
import {
  pickablePcs,
  playableKeys,
  sheetFor,
  startingState,
  type Sheet,
} from '#/lib/play-prototype-sheet'
import { termTexts } from '#/lib/play-prototype-terms'
import { CONDITION_KEYS, ruleRef, rules, type RuleKey } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { BagTab } from './bag-tab'
import { BottomSheet } from './bottom-sheet'
import { CombatTab } from './combat-tab'
import { CompanionCard } from './companion-card'
import { ConcentrationSection } from './concentration-section'
import { PlayButton } from './controls'
import { DesignOptionsDrawer } from './design-options'
import { GroupColour } from './groups'
import { HelpProvider } from './help'
import { HistorySheet } from './history-sheet'
import { HpDock } from './hp-dock'
import { HpPad } from './hp-pad'
import { Picker } from './picker'
import { RemindersCard } from './reminders-card'
import { RestTab } from './rest-tab'
import { RolePlayTab } from './roleplay-tab'
import { SheetHeader } from './sheet-header'
import { StatusBanner } from './status-banner'
import { showConcentration, type TabProps } from './tab-props'
import { TermsProvider } from './terms'
import { TONE_TEXT } from './tones'
import { UndoToast } from './undo-toast'
import { usePlayStore, type PlayStore } from './use-play-store'

/** A tab of the bottom bar: under "three tabs" the bag and the rests share the Kit tab. */
const TAB_LABELS: Record<PlayTab, { label: string; icon: ReactNode }> = {
  combat: { label: 'Combat', icon: <Swords aria-hidden /> },
  roleplay: { label: 'RolePlay', icon: <MessagesSquare aria-hidden /> },
  bag: { label: 'Bag', icon: <Backpack aria-hidden /> },
  rest: { label: 'Rest', icon: <BedDouble aria-hidden /> },
}

const CONDITIONS = CONDITION_KEYS.map((key) => ({ key, name: rules[key].name }))

/** How long the undo toast stays. */
const TOAST_MS = 9000

const toTop = () => window.scrollTo({ top: 0 })

const route = getRouteApi('/play')

/** What just changed, with the state from before it so the player can take it back. */
type Toast = { message: string; previous?: PlayState }

/** The moment that just happened and what wants remembering at it. */
type Fired = { trigger: PlayTrigger; reminders: PlayReminder[] }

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

/** The library creature a companion spell summons: only its own book loads. */
function useCompanionCreature(source: Sheet['companionSource']) {
  const [creature, setCreature] = useState<{ printed: PrintedStatBlock; owned: OwnedCreature }>()
  useEffect(() => {
    if (!source) return
    let current = true
    void loadMonsterPrinting(
      { ref: 'monster', key: source.monster },
      { ref: 'publication', key: source.publication },
    ).then((loaded) => {
      const owned = loaded?.owned
        ? ownedCreatureOf(loaded.owned.publication, loaded.owned.monster)
        : undefined
      if (current && loaded && owned) setCreature({ printed: loaded.printing.stats, owned })
    })
    return () => {
      current = false
    }
  }, [source])
  return creature
}

/**
 * The player sheet prototype: pick your character once, then play them from a phone. The sheet
 * keeps count; the dice stay on the table. State lives on this device only.
 */
export function PlayPrototypeScreen() {
  const [store, updateStore] = usePlayStore()
  const linked = route.useSearch()
  const navigate = route.useNavigate()
  const [note, setNote] = useState<string>()
  const remembered = store?.options
  const options = useMemo(
    () => resolveDesignOptions(remembered ?? {}, linked),
    [remembered, linked],
  )
  // A link's design options stick on this device, so the next plain /play shows the same.
  useEffect(() => {
    if (!remembered) return
    if (Object.entries(linked).every(([key, value]) => remembered[key as DesignKey] === value))
      return
    updateStore((current) => ({ ...current, options: { ...current.options, ...linked } }))
  }, [remembered, linked, updateStore])
  const chooseOption = (question: DesignKey, variant: string) => {
    const next = { ...options, [question]: variant } as DesignOptions
    updateStore((current) => ({ ...current, options: next }))
    // The address bar always links to the combination showing.
    void navigate({ search: next, replace: true, resetScroll: false })
  }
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
          store={store}
          options={options}
          onOption={chooseOption}
          onChange={(next) =>
            updateStore((current) => ({
              ...current,
              sheets: { ...current.sheets, [sheet.key]: next },
              // Offline, every change waits; back online they are all saved at once.
              unsaved: current.offline ? current.unsaved + 1 : 0,
            }))
          }
          onSetting={(setting) =>
            updateStore((current) => ({
              ...current,
              ...setting,
              ...(setting.offline === false ? { unsaved: 0 } : {}),
            }))
          }
          onSwitch={() => updateStore((current) => ({ ...current, pc: null }))}
        />
      ) : (
        <Picker
          pcs={pickablePcs(pcs)}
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
  store,
  options,
  onOption,
  onChange,
  onSetting,
  onSwitch,
}: {
  sheet: Sheet
  state: PlayState
  /** The player's settings and the prototype's offline switch, kept on this device. */
  store: Pick<PlayStore, 'help' | 'offline' | 'unsaved'>
  /** The design variants showing, and how the reviewer picks another. Prototype-only. */
  options: DesignOptions
  onOption: (question: DesignKey, variant: string) => void
  onChange: (state: PlayState) => void
  onSetting: (setting: Partial<Pick<PlayStore, 'help' | 'offline'>>) => void
  onSwitch: () => void
}) {
  const [padOpen, setPadOpen] = useState(false)
  const [designing, setDesigning] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [open, setOpen] = useState<string>()
  const [choosing, setChoosing] = useState(false)
  const [afterRest, setAfterRest] = useState(false)
  const [toast, setToast] = useState<Toast>()
  const [history, setHistory] = useState<readonly HistoryEntry[]>([])
  const [fired, setFired] = useState<Fired>()
  const catalogue = useCatalogue(true)
  const creature = useCompanionCreature(sheet.companionSource)
  const terms = useMemo(() => termTexts(sheet), [sheet])
  const companionLevel = state.companion?.level
  const steed = useMemo(
    () =>
      creature && companionLevel && sheet.companionSource
        ? companionBlock(
            creature.printed,
            creature.owned,
            sheet,
            companionLevel,
            sheet.companionSource.option,
          )
        : undefined,
    [creature, companionLevel, sheet],
  )

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(undefined), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const act: TabProps['act'] = (change, how) => {
    const next = change(state)
    if (next.state === state && !next.said) return
    if (!how?.keepOpen) setOpen(undefined)
    setToast({
      message: next.said,
      ...(next.state === state ? {} : { previous: state }),
    })
    if (next.state === state) return
    setHistory((current) => remember(current, next.said, state))
    onChange(next.state)
    if (!how?.fires) return
    const reminders = remindersFor(how.fires, sheet, next.state, how.context)
    setFired(reminders.length ? { trigger: how.fires, reminders } : undefined)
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
  const fromPad = (change: Change, damage = false) => {
    setPadOpen(false)
    const dropped = state.hp > 0 && change.state.hp === 0
    act(() => change, damage ? { fires: dropped ? 'wouldDie' : 'damaged' } : undefined)
    // Dropping to 0 HP can't wait: bring the death saves into view. Nor can a concentration save.
    if (dropped) toTop()
    else if (change.state.concentrationCheck && !state.concentrationCheck)
      setTimeout(showConcentration)
  }
  const tabs: PlayTab[] =
    options.tabs === 'three' ? ['combat', 'roleplay', 'bag'] : ['combat', 'roleplay', 'bag', 'rest']
  // Under "three tabs" the rests live on the Kit tab, so a sheet left on Rest opens there.
  const showing = tabs.includes(state.tab) ? state.tab : options.tabs === 'three' ? 'bag' : 'combat'
  const showTab = (tab: PlayTab) => {
    setOpen(undefined)
    setChoosing(false)
    setAfterRest(false)
    quiet((current) => ({ ...current, tab }))
    toTop()
  }

  const describeEffect = (effect: PlayEffect): ReactNode => {
    const about = effect.about
    const named = conditionsOf(effect).filter((key): key is RuleKey => key in rules)
    if (named.length) return named.map((key) => <RuleExplanation key={key} rule={ruleRef(key)} />)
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
  const hpPad = {
    hp: state.hp,
    maxHp: sheet.maxHp,
    temp: state.temp,
    afterDamage: (amount: number) => hpAfterDamage(state, amount),
    disabled: state.dead,
    onDamage: (amount: number) => fromPad(takeDamage(state, sheet, amount), true),
    onHeal: (amount: number) => fromPad(heal(state, sheet, amount)),
    onTemp: (amount: number) => fromPad(setTemp(state, amount)),
    onClearTemp: () => fromPad(setTemp(state, 0)),
  }
  const closePad = useCallback(() => setPadOpen(false), [])
  const closeDesign = useCallback(() => setDesigning(false), [])
  const closeHistory = useCallback(() => setReviewing(false), [])
  const dropToOne =
    sheet.dropToOne && usesLeft(state, sheet, sheet.dropToOne) > 0
      ? sheet.limited[sheet.dropToOne]
      : undefined
  const down = state.dead || state.stable || Boolean(state.dying)
  const held = state.concentration ? sheet.sheetSpells[state.concentration.spell] : undefined
  const conNotes = rollNotes(state, { kind: 'save', ability: 'con' })
  const summoning = sheet.companion ? sheet.sheetSpells[sheet.companion.spell] : undefined
  const companion =
    sheet.companion && summoning ? (
      <CompanionCard
        name={sheet.companion.name}
        spellName={summoning.name}
        block={steed}
        tab={tab}
        onSummon={() => {
          // The summoning spell is a row of the Combat panel: go there and open it.
          quiet((current) => ({ ...current, tab: 'combat' }))
          setOpen(`combat:spell:${summoning.key}`)
        }}
      />
    ) : null
  const rest = (
    <RestTab
      {...tab}
      choosing={choosing}
      afterRest={afterRest}
      onChoosing={(value) => {
        setChoosing(value)
        setAfterRest(false)
        setOpen(undefined)
      }}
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
        setHistory([])
        setFired(undefined)
        onChange(startingState(sheet))
        toTop()
      }}
      settings={{
        help: store.help,
        onHelp: (help) => onSetting({ help }),
        offline: store.offline,
        onOffline: (offline) => {
          onSetting({ offline })
          if (!offline && store.unsaved)
            setToast({
              message: `Back online: ${store.unsaved} change${store.unsaved === 1 ? '' : 's'} saved.`,
            })
        },
      }}
    />
  )

  return (
    <HelpProvider value={store.help}>
      <GroupColour value={options.colour}>
        {/* Remounting on a tab change closes whatever rule word was open on the tab left behind. */}
        <TermsProvider key={showing} texts={terms}>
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
            loose={padOpen && options.hp === 'inline'}
            unsaved={store.unsaved}
            offline={store.offline}
            changes={history.length}
            help={store.help}
            onHistory={() => setReviewing(true)}
            onHelp={() => onSetting({ help: !store.help })}
            onTogglePad={
              options.hp === 'dock'
                ? undefined
                : () => {
                    setPadOpen((value) => !value)
                    if (!padOpen && options.hp === 'inline') toTop()
                  }
            }
            onSwitch={() => {
              setPadOpen(false)
              setOpen(undefined)
              onSwitch()
            }}
          >
            {padOpen && options.hp === 'inline' ? <HpPad {...hpPad} /> : null}
          </SheetHeader>

          <main
            className={cn(
              'mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-[18px] px-3 pt-3.5 md:max-w-[880px] md:grid-cols-2 md:items-start md:gap-x-6 md:px-5',
              options.hp === 'dock' ? 'pb-[190px]' : 'pb-[120px]',
            )}
          >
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
            {fired ? (
              <RemindersCard
                trigger={fired.trigger}
                reminders={fired.reminders}
                action={(reminder) => {
                  const effect = state.effects.find((candidate) => candidate.id === reminder.effect)
                  return effect ? (
                    <span className="mt-1.5 block">
                      <PlayButton
                        size="sm"
                        onClick={() => {
                          act((current) => endEffect(current, effect.id), { keepOpen: true })
                          setFired((current) =>
                            current && current.reminders.length > 1
                              ? {
                                  ...current,
                                  reminders: current.reminders.filter(
                                    (candidate) => candidate.id !== reminder.id,
                                  ),
                                }
                              : undefined,
                          )
                        }}
                      >
                        {effect.name} ended
                      </PlayButton>
                    </span>
                  ) : null
                }}
                onDismiss={(id) =>
                  setFired((current) => {
                    const reminders = current?.reminders.filter((reminder) => reminder.id !== id)
                    return current && reminders?.length ? { ...current, reminders } : undefined
                  })
                }
                onClose={() => setFired(undefined)}
              />
            ) : null}
            {held || showing === 'combat' ? (
              <ConcentrationSection
                spell={held}
                check={state.concentrationCheck}
                conSave={bonusNow(sheet.conSave, conNotes)}
                notes={conNotes}
                onStop={() => act((current) => endConcentration(current, sheet, false))}
                onKeep={() => quiet(keepConcentration)}
                onLose={() => act((current) => endConcentration(current, sheet, true))}
              />
            ) : null}
            {showing === 'combat' ? (
              <CombatTab
                {...tab}
                catalogue={catalogue}
                conditions={CONDITIONS}
                describeEffect={describeEffect}
                effectEnding={options.effects}
                companion={companion}
              />
            ) : showing === 'roleplay' ? (
              <RolePlayTab {...tab} catalogue={catalogue} companion={companion} />
            ) : showing === 'bag' ? (
              <>
                <BagTab {...tab} catalogue={catalogue} />
                {options.tabs === 'three' ? rest : null}
              </>
            ) : (
              rest
            )}
          </main>

          {toast ? (
            <UndoToast
              message={toast.message}
              aboveDock={options.hp === 'dock'}
              onUndo={
                toast.previous
                  ? () => {
                      onChange(toast.previous!)
                      setHistory((current) => current.slice(1))
                      setToast(undefined)
                    }
                  : undefined
              }
            />
          ) : null}

          {options.hp === 'dock' ? <HpDock {...hpPad} /> : null}
          {padOpen && options.hp === 'sheet' ? (
            <BottomSheet
              label="Change hit points"
              onClose={closePad}
              className="border-emerald-400"
            >
              <div className="flex items-center gap-2 px-1">
                <Heart aria-hidden className={cn('size-6 shrink-0', TONE_TEXT.heal)} />
                <b className="text-[30px] leading-none font-extrabold tabular-nums">{state.hp}</b>
                <span className="text-muted-foreground tabular-nums">/ {sheet.maxHp} HP</span>
                {state.temp ? (
                  <span className={cn('text-sm font-bold tabular-nums', TONE_TEXT.temp)}>
                    +{state.temp} temp
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={closePad}
                  className="text-muted-foreground ml-auto min-h-11 cursor-pointer px-2 text-[13px] font-semibold"
                >
                  Close
                </button>
              </div>
              <HpPad {...hpPad} />
            </BottomSheet>
          ) : null}

          <nav className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur">
            <div className="mx-auto flex max-w-[560px] px-1 md:max-w-[880px] md:px-5">
              {tabs.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-current={showing === key ? 'page' : undefined}
                  onClick={() => showTab(key)}
                  className={cn(
                    'grid h-[62px] min-w-0 flex-1 cursor-pointer place-items-center content-center gap-0.5 border-t-[3px] border-transparent text-center text-xs font-bold [&_svg]:size-6',
                    showing === key ? 'border-t-primary text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {TAB_LABELS[key].icon}
                  {key === 'bag' && options.tabs === 'three' ? 'Kit' : TAB_LABELS[key].label}
                </button>
              ))}
              <button
                type="button"
                aria-expanded={designing}
                aria-label="Design options (prototype only)"
                onClick={() => setDesigning(true)}
                className="grid h-[62px] min-w-0 flex-1 cursor-pointer place-items-center content-center gap-0.5 border-t-[3px] border-amber-400 bg-amber-400/15 text-center text-xs font-bold text-amber-700 dark:text-amber-400 [&_svg]:size-6"
              >
                <SlidersHorizontal aria-hidden />
                Design
              </button>
            </div>
          </nav>

          {reviewing ? (
            <HistorySheet
              history={history}
              onUndo={(id) => {
                const undone = undoTo(history, id)
                if (!undone) return
                onChange(undone.state)
                setHistory(undone.history)
                setToast(undefined)
                setFired(undefined)
                setReviewing(false)
              }}
              onClose={closeHistory}
            />
          ) : null}
          {designing ? (
            <DesignOptionsDrawer options={options} onChoose={onOption} onClose={closeDesign} />
          ) : null}
        </TermsProvider>
      </GroupColour>
    </HelpProvider>
  )
}
