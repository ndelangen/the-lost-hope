import { useLocation, useNavigate } from '@tanstack/react-router'
import { Backpack, BedDouble, Heart, MessagesSquare, Swords } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import { LiveStoreProvider } from '#/components/live-store/live-store-provider'
import { RuleExplanation } from '#/components/rule-term'
import { openSuggestions, SUGGESTIONS_HASH } from '#/lib/character-suggestions'
import {
  effectFacts,
  fetchPlayFile,
  fetchPlayPack,
  PLAY_CATALOGUE_ABOUTS_PATH,
  PLAY_CATALOGUE_PATH,
  type PlayCatalogue,
  type PlayCatalogueAbouts,
  type PlayPack,
} from '#/lib/play-pack'
import { campaignPickablePcs } from '#/lib/play-pickable'
import {
  addSpellEffect,
  COIN_NAMES,
  conditionsOf,
  type Coin,
  deathSave,
  dropToOneInstead,
  endConcentration,
  endEffect,
  hasCondition,
  heal,
  hpAfterDamage,
  keepConcentration,
  killsOutright,
  newEffectId,
  setTemp,
  takeDamage,
  undoDeath,
  usesLeft,
  type Change,
  type PlayEffect,
  type PlayState,
  type PlayTab,
} from '#/lib/player-sheet'
import type { CatalogueEntry } from '#/lib/player-sheet-catalogue'
import { beastBlock, companionBlock } from '#/lib/player-sheet-companion'
import { remember, undoTo, type HistoryEntry } from '#/lib/player-sheet-history'
import { remindersFor, type PlayReminder, type PlayTrigger } from '#/lib/player-sheet-reminders'
import { restLines, type RestLine } from '#/lib/player-sheet-rest'
import {
  AC_SPELLS_FROM_OTHERS,
  acNow,
  bonusNow,
  isBrief,
  rollNotes,
} from '#/lib/player-sheet-rolls'
import { togglePin, type PlaySettings } from '#/lib/player-sheet-settings'
import { changeOf, playStateOf } from '#/lib/player-sheet-store'
import { termTexts } from '#/lib/player-sheet-terms'
import { CONDITION_KEYS, ruleRef, rules, type RuleKey } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { AcSheet } from './ac-sheet'
import { BagTab } from './bag-tab'
import { BottomSheet } from './bottom-sheet'
import { CombatTab } from './combat-tab'
import { CompanionCard } from './companion-card'
import { ConcentrationSection } from './concentration-section'
import { PlayButton } from './controls'
import { HelpProvider } from './help'
import { HistorySheet } from './history-sheet'
import { HomeScreenPrompt } from './home-screen-section'
import { HpDock } from './hp-dock'
import { HpPad } from './hp-pad'
import { Picker } from './picker'
import { RemindersCard } from './reminders-card'
import { RestSummary } from './rest-summary'
import { RestTab } from './rest-tab'
import { RolePlayTab } from './roleplay-tab'
import { SettingsSheet } from './settings-sheet'
import { SheetHeader } from './sheet-header'
import { ShipHold } from './ship-hold'
import { StatusBanner } from './status-banner'
import { SuggestionsScreen } from './suggestions-screen'
import {
  showConcentration,
  type Friend,
  type GiveCoinsTo,
  type GiveTo,
  type TabProps,
} from './tab-props'
import { TermsProvider } from './terms'
import { TONE_TEXT } from './tones'
import { UndoToast } from './undo-toast'
import { useAwake } from './use-awake'
import { useDeviceStore } from './use-device-store'
import { useLiveSheet } from './use-live-sheet'
import { useTyping } from './use-typing'

/** The tabs of the bottom bar, in order. */
const TABS: Record<PlayTab, { label: string; icon: ReactNode }> = {
  combat: { label: 'Combat', icon: <Swords aria-hidden /> },
  roleplay: { label: 'RolePlay', icon: <MessagesSquare aria-hidden /> },
  bag: { label: 'Bag', icon: <Backpack aria-hidden /> },
  rest: { label: 'Rest', icon: <BedDouble aria-hidden /> },
}

const CONDITIONS = CONDITION_KEYS.map((key) => ({ key, name: rules[key].name }))

/** How long the undo toast stays. */
const TOAST_MS = 9000

const toTop = () => window.scrollTo({ top: 0 })

/** What just changed, with what takes it back, when it can be: a history entry, or a call. */
type Toast = { message: string; note?: string; undo?: number | (() => void) }

/** One action on the live sheet, as the store applies it. */
type SheetChange = NonNullable<ReturnType<typeof changeOf>>

/** The moment that just happened and what wants remembering at it. */
type Fired = { trigger: PlayTrigger; reminders: PlayReminder[] }

/**
 * A character's pack: undefined while it loads, null when the site has none for them (they
 * retired or lost their build), and `failed` when it couldn't be read, with a way to try again.
 */
function usePlayPack(key: string | null | undefined) {
  const [loaded, setLoaded] = useState<{ key: string; pack: PlayPack | null | 'failed' }>()
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!key) return
    let current = true
    void fetchPlayPack(key).then(
      (pack) => current && setLoaded({ key, pack }),
      () => current && setLoaded({ key, pack: 'failed' }),
    )
    return () => {
      current = false
    }
  }, [key, attempt])
  const retry = useCallback(() => {
    setLoaded(undefined)
    setAttempt((count) => count + 1)
  }, [])
  return { pack: key && loaded?.key === key ? loaded.pack : undefined, retry }
}

/**
 * Every item a bag can hold: the list loads once the sheet is on screen, and what each item is
 * only once the player looks at their bag or an item.
 */
function useCatalogue(withAbouts: boolean) {
  const [catalogue, setCatalogue] = useState<PlayCatalogue>()
  const [abouts, setAbouts] = useState<PlayCatalogueAbouts>()
  useEffect(() => {
    let current = true
    void fetchPlayFile<PlayCatalogue>(PLAY_CATALOGUE_PATH).then(
      (list) => current && setCatalogue(list),
    )
    return () => {
      current = false
    }
  }, [])
  useEffect(() => {
    if (!withAbouts || abouts) return
    let current = true
    void fetchPlayFile<PlayCatalogueAbouts>(PLAY_CATALOGUE_ABOUTS_PATH).then(
      (read) => current && setAbouts(read),
    )
    return () => {
      current = false
    }
  }, [withAbouts, abouts])
  return useMemo(
    (): readonly CatalogueEntry[] | undefined =>
      catalogue?.map((entry) => ({ ...entry, about: abouts?.[entry.id] ?? '' })),
    [catalogue, abouts],
  )
}

/** Who can be picked: fixed for as long as the page is open. */
const PICKABLE = campaignPickablePcs()

const LOADING = <p className="text-muted-foreground p-6">Loading your sheet…</p>

/**
 * The player sheet: pick your character once, then play them from a phone. The sheet keeps
 * count; the dice stay on the table. The character comes from the campaign data, their state
 * from the live store, and the pick and settings stay on this device.
 */
export function PlayerSheetScreen() {
  const [device, updateDevice] = useDeviceStore()
  const { pack, retry } = usePlayPack(device?.pc)
  const sheet = pack && pack !== 'failed' ? pack.sheet : undefined
  const picking = device !== undefined && !device.pc
  const navigate = useNavigate()
  // The suggestions have an address of their own, so the DM can send a player straight to them.
  const atSuggestions = useLocation({ select: ({ hash }) => hash === SUGGESTIONS_HASH })
  const showSuggestions = (show: boolean) =>
    void navigate({ to: '/play', hash: show ? SUGGESTIONS_HASH : '', replace: !show })

  // The DM's "Play as" opens the sheet at `?pc=<key>`: that character becomes this device's pick.
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get('pc')
    if (!asked) return
    history.replaceState(history.state, '', location.pathname + location.hash)
    if (PICKABLE.some((pc) => pc.key === asked))
      updateDevice((current) => ({ ...current, pc: asked }))
  }, [updateDevice])

  // While the player picks, every pack loads: the sheet opens the moment they tap.
  useEffect(() => {
    if (!picking) return
    for (const pc of PICKABLE) fetchPlayPack(pc.key).catch(() => undefined)
  }, [picking])

  return (
    <div className="bg-background text-foreground min-h-dvh pt-[env(safe-area-inset-top)] text-base leading-snug">
      {/* Opened from the home screen, the page runs under the clock and battery: keep that strip clear. */}
      <div
        aria-hidden
        className="bg-background fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)]"
      />
      {!device || (device.pc && pack === undefined) ? (
        LOADING
      ) : pack === 'failed' ? (
        <div className="grid gap-3 p-6">
          <p>Your sheet couldn’t be loaded. Check the connection and try again.</p>
          <PlayButton onClick={retry}>Try again</PlayButton>
        </div>
      ) : pack && sheet ? (
        <LiveStoreProvider>
          <LiveSheet
            // Another character is another sheet: nothing open or remembered carries over.
            key={sheet.key}
            pack={pack}
            settings={device.settings}
            onSetting={(setting) =>
              updateDevice((current) => ({
                ...current,
                settings: { ...current.settings, ...setting },
              }))
            }
            onSwitch={() => updateDevice((current) => ({ ...current, pc: null }))}
            suggestions={{
              total: pack.suggestions.length,
              open: openSuggestions(pack.suggestions, device.answers[sheet.key]).length,
            }}
            onSuggestions={() => showSuggestions(true)}
            pins={device.pins[sheet.key] ?? []}
            onPin={(id) =>
              updateDevice((current) => ({
                ...current,
                pins: {
                  ...current.pins,
                  [sheet.key]: togglePin(current.pins[sheet.key] ?? [], id),
                },
              }))
            }
          />
          {atSuggestions ? (
            <SuggestionsScreen
              pc={{ key: sheet.key, name: sheet.name, avatar: sheet.avatar }}
              suggestions={pack.suggestions}
              answers={device.answers[sheet.key] ?? {}}
              onAnswered={(key, answer) =>
                updateDevice((current) => ({
                  ...current,
                  answers: {
                    ...current.answers,
                    [sheet.key]: { ...current.answers[sheet.key], [key]: answer },
                  },
                }))
              }
              onClose={() => showSuggestions(false)}
            />
          ) : null}
        </LiveStoreProvider>
      ) : (
        <Picker
          pcs={PICKABLE}
          onPick={(key) => updateDevice((current) => ({ ...current, pc: key }))}
        />
      )}
    </div>
  )
}

/** One character's sheet as the live store holds it, once it has loaded. */
function LiveSheet({
  pack,
  ...device
}: Pick<
  Parameters<typeof PlaySheet>[0],
  | 'pack'
  | 'settings'
  | 'onSetting'
  | 'onSwitch'
  | 'suggestions'
  | 'onSuggestions'
  | 'pins'
  | 'onPin'
>) {
  const { sheet } = pack
  const live = useLiveSheet(sheet.key, sheet.maxHp, sheet.startsPrepared)
  const explain = useMemo(() => effectFacts(pack), [pack])
  const state = useMemo(
    () => (live.fields ? playStateOf(live.fields, sheet.maxHp, explain) : undefined),
    [live.fields, sheet.maxHp, explain],
  )
  if (!state) return LOADING
  const friends = PICKABLE.filter(
    (pc) => pc.key !== sheet.key && live.withSheets?.includes(pc.key),
  ).map(({ key, name }) => ({ key, name }))
  return (
    <PlaySheet
      pack={pack}
      state={state}
      saving={live}
      onApply={live.apply}
      friends={friends}
      onGive={live.give}
      onGiveCoins={live.giveCoins}
      track={live.track}
      wait={live.wait}
      {...device}
    />
  )
}

/** One character's sheet: the header that is always in reach, the tab showing, and the tab bar. */
function PlaySheet({
  pack,
  state,
  settings,
  saving,
  onApply,
  friends,
  onGive,
  onGiveCoins,
  track,
  wait,
  onSetting,
  onSwitch,
  suggestions,
  onSuggestions,
  pins,
  onPin,
}: {
  pack: PlayPack
  state: PlayState
  /** The player's own settings, kept on this device. */
  settings: PlaySettings
  /** Whether the live store has every change: how many wait, and how many it refused. */
  saving: { unsaved: number; offline: boolean; refused: number }
  /** Send changes to the live store, in order. An undo is the inverse of what was sent. */
  onApply: (changes: readonly SheetChange[]) => void
  /** The other characters at the table with a sheet: who the player can hand things to. */
  friends: readonly Friend[]
  onGive: (to: string, id: string, count: number, unique: boolean) => Promise<unknown>
  onGiveCoins: (to: string, coin: Coin, amount: number) => Promise<unknown>
  /** Counts a write that is not the sheet's own, such as one to a ship's hold, as unsaved. */
  track: (write: Promise<unknown>) => void
  /** The same, for a write whose refusal the caller tells the player about. */
  wait: (write: Promise<unknown>) => Promise<unknown>
  onSetting: (setting: Partial<PlaySettings>) => void
  onSwitch: () => void
  /** How many suggestions there are for this character, and how many are unanswered. */
  suggestions: { total: number; open: number }
  onSuggestions: () => void
  /** The Combat actions the player pinned, by action id, kept on this device. */
  pins: readonly string[]
  onPin: (id: string) => void
}) {
  const [showing, setShowing] = useState<PlayTab>('combat')
  // The phone's keyboard covers the bottom of the screen: the bars fixed there step aside.
  const typing = useTyping()
  const [padOpen, setPadOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [acOpen, setAcOpen] = useState(false)
  const { hpControl, help } = settings
  useAwake(settings.awake)
  const [reviewing, setReviewing] = useState(false)
  const [open, setOpen] = useState<string>()
  const [choosing, setChoosing] = useState(false)
  const [afterRest, setAfterRest] = useState(false)
  const [toast, setToast] = useState<Toast>()
  const [history, setHistory] = useState<readonly HistoryEntry[]>([])
  const [fired, setFired] = useState<Fired>()
  const [rested, setRested] = useState<{ rest: 'short' | 'long'; lines: RestLine[] }>()
  const { sheet, companion: creature } = pack
  const catalogue = useCatalogue(showing === 'bag' || Boolean(open?.includes(':item:')))
  const terms = useMemo(() => termTexts(sheet), [sheet])
  const companionLevel = state.companion?.level
  const companionStats = useMemo(() => {
    const source = sheet.companionSource
    if (source?.kind === 'beast') return beastBlock(source.stats)
    return creature && companionLevel && source
      ? companionBlock(
          creature.printed,
          creature.owned,
          sheet,
          sheet.companion?.spell ? sheet.sheetSpells[sheet.companion.spell]?.yours : undefined,
          companionLevel,
          source.option,
        )
      : undefined
  }, [creature, companionLevel, sheet])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(undefined), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  // A change the store refused was taken back on screen: say so, once per refusal.
  const refusedBefore = useRef(saving.refused)
  useEffect(() => {
    if (saving.refused === refusedBefore.current) return
    refusedBefore.current = saving.refused
    setToast({ message: 'That change couldn’t be saved, so it was taken back.' })
  }, [saving.refused])

  const act: TabProps['act'] = (change, how) => {
    const next = change(state)
    const forward = changeOf(state, next.state)
    if (!forward && !next.said) return
    if (!how?.keepOpen) setOpen(undefined)
    if (!forward) {
      setToast({ message: next.said })
      return
    }
    // What takes it back is the same change the other way round.
    const remembered = remember(history, next.said, changeOf(next.state, state) ?? {})
    setHistory(remembered)
    setToast({ message: next.said, note: how?.note, undo: remembered[0]!.id })
    onApply([forward])
    if (!how?.fires) return
    if (how.fires === 'shortRest' || how.fires === 'longRest') {
      const rest = how.fires === 'longRest' ? 'long' : 'short'
      setRested({ rest, lines: restLines(state, next.state, sheet) })
      toTop()
    }
    const reminders = remindersFor(how.fires, sheet, next.state, how.context)
    setFired(reminders.length ? { trigger: how.fires, reminders } : undefined)
  }
  const quiet: TabProps['quiet'] = (change) => {
    const forward = changeOf(state, change(state))
    if (forward) onApply([forward])
  }
  /** Hand an item to another character. It can't be undone here: they can hand it back. */
  const give: GiveTo = (to, entry, name, count, unique) => {
    setOpen(undefined)
    onGive(to.key, entry.id, count, unique)
      .then(() =>
        setToast({ message: `Gave ${count > 1 ? `${count} ` : ''}${name} to ${to.name}.` }),
      )
      .catch((error: unknown) =>
        setToast({
          message: /already have/.test(String(error))
            ? `${to.name} already has ${name}.`
            : `${name} couldn’t be given. Try again.`,
        }),
      )
  }
  const giveCoins: GiveCoinsTo = (to, coin, amount) => {
    const name = COIN_NAMES[coin].toLowerCase()
    if (amount > state.coins[coin]) {
      setToast({ message: `You only have ${state.coins[coin]} ${name}.` })
      return
    }
    setOpen(undefined)
    onGiveCoins(to.key, coin, amount)
      .then(() => setToast({ message: `Gave ${amount} ${name} to ${to.name}.` }))
      .catch(() => setToast({ message: `The ${name} couldn’t be given. Try again.` }))
  }
  /** Take a change back, and every change after it: their inverses go to the store together. */
  const undo = (id: number) => {
    const undone = undoTo(history, id)
    if (!undone) return
    onApply(undone.changes)
    setHistory(undone.history)
    setToast(undefined)
    setFired(undefined)
    setRested(undefined)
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
    else if (change.state.concentrationChecks && !state.concentrationChecks)
      setTimeout(showConcentration)
  }
  const showTab = (tab: PlayTab) => {
    setOpen(undefined)
    setChoosing(false)
    setAfterRest(false)
    setShowing(tab)
    toTop()
  }

  const describeEffect = (effect: PlayEffect): ReactNode => {
    const about = effect.about
    const named = conditionsOf(effect).filter((key): key is RuleKey => key in rules)
    if (named.length) return named.map((key) => <RuleExplanation key={key} rule={ruleRef(key)} />)
    if (about?.kind === 'spell') {
      // Someone else's spell on you isn't on your own list: the pack has the party's spells.
      const spell =
        sheet.sheetSpells[about.key]?.entry ??
        (Object.hasOwn(pack.spells, about.key) ? pack.spells[about.key] : undefined)
      return spell ? (
        <ContentRenderer content={spell.text.slice(0, 1)} className="text-[15px]" />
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
    resists: [
      ...sheet.resistances,
      ...(hasCondition(state.effects, 'petrified') ? ['all damage while Petrified'] : []),
    ],
    atZero: state.hp === 0,
    killsOutright: (amount: number) => killsOutright(state, sheet, amount),
    onDamage: (amount: number, critical: boolean) =>
      fromPad(takeDamage(state, sheet, amount, critical), true),
    onHeal: (amount: number) => fromPad(heal(state, sheet, amount)),
    onTemp: (amount: number) => fromPad(setTemp(state, amount)),
    onClearTemp: () => fromPad(setTemp(state, 0)),
  }
  const closePad = useCallback(() => setPadOpen(false), [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const closeAc = useCallback(() => setAcOpen(false), [])
  const closeHistory = useCallback(() => setReviewing(false), [])
  const dropToOne =
    sheet.dropToOne && usesLeft(state, sheet, sheet.dropToOne) > 0
      ? sheet.limited[sheet.dropToOne]
      : undefined
  const armour = acNow({ ac: sheet.ac, dexModifier: sheet.block.modifier.dex }, state)
  const down = state.dead || state.stable || Boolean(state.dying)
  const held = state.concentration ? sheet.sheetSpells[state.concentration.spell] : undefined
  const conNotes = rollNotes(state, { kind: 'save', ability: 'con' })
  const summoning = sheet.companion?.spell ? sheet.sheetSpells[sheet.companion.spell] : undefined
  const companion =
    sheet.companion && (summoning || !sheet.companion.spell) ? (
      <CompanionCard
        name={sheet.companion.name}
        spellName={summoning?.name}
        block={companionStats}
        tab={tab}
        onSummon={() => {
          if (!summoning) return
          // The summoning spell is a row of the Combat panel: go there and open it.
          setShowing('combat')
          setOpen(`combat:spell:${summoning.key}`)
        }}
      />
    ) : null

  return (
    <HelpProvider value={help}>
      {/* Remounting on a tab change closes whatever rule word was open on the tab left behind. */}
      <TermsProvider key={showing} texts={terms}>
        <SheetHeader
          name={sheet.name}
          line={sheet.line}
          avatar={sheet.avatar}
          hp={state.hp}
          maxHp={sheet.maxHp}
          temp={state.temp}
          ac={armour.ac}
          normalAc={sheet.ac}
          onAc={() => setAcOpen(true)}
          brief={armour.parts.filter(({ effect }) => isBrief(effect))}
          onEnd={(effect) => act((current) => endEffect(current, effect.id))}
          padOpen={padOpen}
          loose={padOpen && hpControl === 'inline'}
          unsaved={saving.unsaved}
          offline={saving.offline}
          changes={history.length}
          settingsOpen={settingsOpen}
          onHistory={() => setReviewing(true)}
          onSettings={() => setSettingsOpen(true)}
          onTogglePad={
            hpControl === 'dock'
              ? undefined
              : () => {
                  setPadOpen((value) => !value)
                  if (!padOpen && hpControl === 'inline') toTop()
                }
          }
          onSwitch={() => {
            setPadOpen(false)
            setOpen(undefined)
            onSwitch()
          }}
        >
          {padOpen && hpControl === 'inline' ? <HpPad {...hpPad} /> : null}
        </SheetHeader>

        <main
          className={cn(
            'mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)] gap-[18px] px-3 pt-3.5 md:max-w-[880px] md:grid-cols-2 md:items-start md:gap-x-6 md:px-5',
            hpControl === 'dock' ? 'pb-[190px]' : 'pb-[120px]',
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
          ) : (
            <HomeScreenPrompt />
          )}
          {rested ? <RestSummary {...rested} onClose={() => setRested(undefined)} /> : null}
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
              checks={state.concentrationChecks ?? []}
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
              companion={companion}
              pins={pins}
              stickySlots={settings.stickySlots && !typing}
              onPin={onPin}
              onPrepare={() => {
                showTab('rest')
                setChoosing(true)
              }}
            />
          ) : showing === 'roleplay' ? (
            <RolePlayTab {...tab} catalogue={catalogue} companion={companion} />
          ) : showing === 'bag' ? (
            <BagTab
              {...tab}
              catalogue={catalogue}
              friends={friends}
              onGive={give}
              onGiveCoins={giveCoins}
              ships={pack.ships}
              holds={pack.ships.map((ship) => (
                <ShipHold
                  key={ship.key}
                  ship={ship}
                  open={open}
                  onOpen={onOpen}
                  onClose={() => setOpen(undefined)}
                  catalogue={catalogue}
                  takers={[{ key: sheet.key, name: 'You' }, ...friends]}
                  track={track}
                  wait={wait}
                  onSaid={(message, takeBack) =>
                    setToast({ message, ...(takeBack ? { undo: takeBack } : {}) })
                  }
                />
              ))}
            />
          ) : (
            <RestTab
              {...tab}
              suggestions={suggestions}
              onSuggestions={onSuggestions}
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
            />
          )}
        </main>

        {toast && !typing ? (
          <UndoToast
            message={toast.message}
            note={toast.note}
            aboveDock={hpControl === 'dock'}
            onUndo={
              toast.undo === undefined
                ? undefined
                : () => {
                    if (typeof toast.undo === 'number') return undo(toast.undo)
                    setToast(undefined)
                    toast.undo?.()
                  }
            }
          />
        ) : null}

        {hpControl === 'dock' ? (
          <div hidden={typing}>
            <HpDock {...hpPad} />
          </div>
        ) : null}
        {padOpen && hpControl === 'sheet' ? (
          <BottomSheet label="Change hit points" onClose={closePad} className="border-emerald-400">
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

        <nav
          hidden={typing}
          className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-[560px] px-1 md:max-w-[880px] md:px-5">
            {(Object.keys(TABS) as PlayTab[]).map((key) => (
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
                {TABS[key].icon}
                {TABS[key].label}
              </button>
            ))}
          </div>
        </nav>

        {acOpen ? (
          <AcSheet
            ac={armour.ac}
            normal={sheet.ac}
            armor={sheet.armor}
            parts={armour.parts}
            spells={AC_SPELLS_FROM_OTHERS.flatMap((key) => {
              const spell = pack.spells[key]
              const there = armour.parts.some(({ effect }) => effect.about.key === key)
              return spell && !there ? [{ key, name: spell.name, duration: spell.duration }] : []
            })}
            onEnd={(effect) => act((current) => endEffect(current, effect.id))}
            onAdd={({ key, name, duration }) => {
              const id = newEffectId()
              act((current) => addSpellEffect(current, key, name, { id, duration }))
            }}
            onClose={closeAc}
          />
        ) : null}
        {reviewing ? (
          <HistorySheet
            history={history}
            onUndo={(id) => {
              undo(id)
              setReviewing(false)
            }}
            onClose={closeHistory}
          />
        ) : null}
        {settingsOpen ? (
          <SettingsSheet
            settings={settings}
            onChange={(setting) => {
              // The keypad belongs to the way of changing HP being left.
              if (setting.hpControl) setPadOpen(false)
              onSetting(setting)
            }}
            onClose={closeSettings}
          />
        ) : null}
      </TermsProvider>
    </HelpProvider>
  )
}
