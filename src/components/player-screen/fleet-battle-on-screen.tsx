import { Skull } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { SKY_ISLAND_OUTLINES } from '#/components/player-screen/sky-island-outlines'
import { useFleetRoster } from '#/components/player-screen/use-fleet-roster'
import { refs } from '#/data/generated/refs'
import type { Event } from '#/definitions/event'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import {
  add,
  battleCounts,
  battlePlan,
  battleTimeAt,
  cameraAt,
  playbackLength,
  captionAt,
  slowWindows,
  legendAt,
  clamp01,
  curve,
  lerp,
  unit,
  mulberry32,
  scale,
  shipPose,
  pointOf,
  fortressAt,
  FORTRESS,
  type BattlePlan,
  type BattleShip,
  type Camera,
  type LegendRow,
  type LegendStatus,
  type Vec,
} from '#/lib/fleet-battle'
import type { FleetRoster } from '#/lib/fleet-roster'
import { publicAssetUrl } from '#/lib/public-media'
import { cn } from '#/lib/utils'
import { resolveVehicleIcon, VehicleIcon } from '#/lib/vehicle-icons'

/**
 * The battle is drawn as a schematic radar over the sky islands, in the pixels of the Three Sky
 * Kingdoms map. The fortress is sighted off Nimbus's top-left heading north-north-west; the fleet
 * deploys from Tempest and holds over Nimbus's bottom-right, where the party comes aboard.
 */
const HOME = refs.locations.tempest
const HOLD: Vec = { x: 640, y: 340 }
const FORTRESS_START: Vec = { x: -60, y: -40 }
const COURSE: Vec = unit({ x: -0.414, y: -1 })
/** How wide the fortress glyph is drawn, in map pixels. */
const FORTRESS_SIZE = 230
/** How long a fired-across portrait takes to fade in on the ship it lands on, in battle seconds. */
const PORTRAIT_FADE = 0.6
const ISLAND_LABELS = [
  refs.locations.nimbus,
  refs.locations.skynet,
  refs.locations.tempest,
] as const

const SIDE_COLOURS = ['#38bdf8', '#f43f5e', '#f59e0b']
const RADAR = 'rgb(94 234 212'

type Located = { name: string; at?: [number, number] }

function located(key: string): Located {
  return SOURCE_REGISTRIES.location[key as keyof typeof SOURCE_REGISTRIES.location] as Located
}

function point(key: string): Vec {
  const [x, y] = located(key).at ?? [0, 0]
  return { x, y }
}

/**
 * The fleet's battle as a live radar plot on the player screen: the ships launch, change sides one
 * by one, and fight it out with cannon hails and heavy shots until only the survivors remain.
 * Press R on the player screen to play it again.
 */
export function FleetBattleOnScreen({
  owner,
  battle,
}: {
  owner: string
  battle?: Pick<Event, 'slug' | 'visualizations'>
}) {
  const replay =
    battle ??
    Object.values(SOURCE_REGISTRIES.event).find((event) =>
      event.visualizations.some((visualization) => visualization.fleet.key === owner),
    )
  const roster = useFleetRoster(owner, replay)
  return roster ? <FleetBattle roster={roster} /> : null
}

function FleetBattle({ roster }: { roster: FleetRoster }) {
  const plan = useMemo(
    () =>
      battlePlan(roster, {
        home: point(HOME.key),
        hold: HOLD,
        fortress: FORTRESS_START,
        course: COURSE,
      }),
    [roster],
  )
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const size = useElementSize(frame)
  const clock = useBattleClock(plan)
  const images = useAvatarImages(plan)
  const icons = useRef(new Map<string, HTMLImageElement>())
  const [hud, setHud] = useState(0)

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || size.width === 0) return
    const ratio = window.devicePixelRatio || 1
    element.width = Math.round(size.width * ratio)
    element.height = Math.round(size.height * ratio)
    let handle = 0
    let lastHud = 0
    const draw = () => {
      const time = clock.now()
      const view = fitCamera(size, cameraAt(plan, time))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      drawBattle(context, plan, view, time, images.current, icons.current, size)
      if (time - lastHud > 0.1 || time >= plan.times.end) {
        lastHud = time
        setHud(time)
      }
      handle = requestAnimationFrame(draw)
    }
    handle = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(handle)
  }, [plan, size, clock, images, icons])

  const caption = captionAt(plan, hud)
  const counts = battleCounts(plan, hud, roster.sides.length)
  const legend = legendAt(plan, hud)

  return (
    <div className="absolute inset-0 flex overflow-hidden bg-[rgb(3_10_14)] portrait:flex-col">
      <IconSprites icons={icons} plan={plan} />
      <div ref={frame} className="relative min-w-0 flex-1 overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 size-full" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.18)_0px,rgb(0_0_0/0.18)_1px,transparent_1px,transparent_3px)] mix-blend-multiply"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgb(0_0_0/0.7)_100%)]"
        />

        <div className="absolute bottom-[4vh] left-[2.5vw] font-mono text-teal-200/90 uppercase portrait:hidden">
          <p className="text-[clamp(0.8rem,1.6vh,1.3rem)] tracking-[0.35em] text-teal-300/60">
            Fleet track · live
          </p>
          <p className="mt-[0.6vh] text-[clamp(1.4rem,3.6vh,3rem)] font-semibold tracking-[0.12em] [text-shadow:0_0_24px_rgb(45_212_191/0.6)]">
            {roster.owner.name}
          </p>
          <p className="mt-[0.4vh] text-[clamp(0.8rem,1.6vh,1.3rem)] tracking-[0.3em] text-teal-300/60 tabular-nums">
            T+{formatClock(hud)}
          </p>
        </div>

        {caption ? (
          <p
            key={caption.text}
            className="fleet-caption absolute inset-x-0 top-[4vh] px-4 text-center font-mono text-[clamp(1.2rem,3.2vh,2.8rem)] font-semibold tracking-[0.18em] text-amber-200 uppercase [text-shadow:0_0_30px_rgb(251_191_36/0.55)] portrait:top-16"
          >
            {caption.text}
          </p>
        ) : null}
      </div>

      <FleetLegend roster={roster} rows={legend} counts={counts} />
    </div>
  )
}

const STATUS_LABEL: Record<LegendStatus, string> = {
  docked: 'Docked',
  'in service': 'In service',
  destroyed: 'Destroyed',
}

/** Every ship by name, grouped under the side it flies for now, with whether it still fights. */
function FleetLegend({
  roster,
  rows,
  counts,
}: {
  roster: FleetRoster
  rows: readonly LegendRow[]
  counts: { flying: number[]; lost: number }
}) {
  const place = useSlidingRows()
  return (
    <aside
      aria-label="Legend"
      className="relative z-10 flex w-[min(30vw,34rem)] shrink-0 [scrollbar-width:none] flex-col gap-[1.6vh] overflow-y-auto border-l border-teal-400/20 bg-[rgb(4_14_20/0.92)] px-[1.4vw] py-[3vh] font-mono uppercase portrait:max-h-[42dvh] portrait:w-full portrait:border-t portrait:border-l-0 portrait:px-4 portrait:py-3"
    >
      <p className="text-[clamp(0.75rem,1.5vh,1.2rem)] tracking-[0.35em] text-teal-300/60">
        Legend · lost {counts.lost}
      </p>
      {roster.sides.map((side, index) => {
        const ships = rows.filter((row) => row.side === index)
        const colour = SIDE_COLOURS[index]!
        return (
          <section key={side.key} className="flex shrink-0 flex-col gap-[0.5vh]">
            <h2
              className="flex items-baseline justify-between gap-[1vw] border-b pb-[0.4vh] text-[clamp(0.9rem,2vh,1.6rem)] font-semibold tracking-[0.14em]"
              style={{ color: colour, borderColor: withAlpha(colour, 0.35) }}
            >
              <span className="truncate">{side.name}</span>
              <span className="tabular-nums">{counts.flying[index]}</span>
            </h2>
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-[0.25vh]">
              {ships.map((row) => (
                <LegendShip key={row.key} row={row} colour={colour} place={place} />
              ))}
            </ul>
          </section>
        )
      })}
    </aside>
  )
}

/**
 * One ship in the legend. A ship switching sides flashes between the two sides' colours before
 * it slides across to its new group; a ship going down blows up in place, then drops, burnt out,
 * to the foot of its group.
 */
function LegendShip({
  row,
  colour,
  place,
}: {
  row: LegendRow
  colour: string
  place: (key: string) => (element: HTMLLIElement | null) => void
}) {
  return (
    <li
      ref={place(row.key)}
      className={cn(
        'relative flex items-center gap-[0.6vw] rounded-md px-[0.3vw] text-[clamp(0.7rem,1.45vh,1.15rem)] tracking-[0.06em] transition-opacity duration-700',
        row.status === 'destroyed' && 'opacity-40',
        row.status === 'docked' && 'opacity-30',
        row.switching && 'fleet-legend-switch',
        row.exploding && 'fleet-legend-explode',
      )}
    >
      {row.exploding ? <span aria-hidden className="fleet-legend-burst" /> : null}
      <span
        className="relative grid size-[1.7em] shrink-0 place-items-center rounded-full border"
        style={{ borderColor: row.exploding ? 'rgb(251 146 60)' : colour, color: 'white' }}
      >
        {row.exploding ? (
          <Skull className="fleet-legend-skull size-[1.05em]" aria-hidden />
        ) : (
          <VehicleIcon icon={row.icon} className="size-[1.05em]" />
        )}
      </span>
      <span
        className={cn(
          'relative min-w-0 flex-1 truncate text-white/90',
          row.status === 'destroyed' && 'line-through',
        )}
      >
        {row.name}
      </span>
      <span
        className="relative shrink-0 text-[0.85em] tracking-[0.12em]"
        style={{
          color: row.exploding
            ? 'rgb(254 215 170)'
            : row.status === 'destroyed'
              ? 'rgb(255 255 255 / 0.6)'
              : row.status === 'docked'
                ? 'rgb(255 255 255 / 0.5)'
                : colour,
        }}
      >
        {row.exploding
          ? 'Hit · going down'
          : row.switching
            ? 'Switching sides'
            : `${row.turned && row.status !== 'destroyed' ? 'Turned · ' : ''}${STATUS_LABEL[row.status]}`}
      </span>
    </li>
  )
}

/**
 * Slides legend rows to their new places instead of letting them jump: each row's position is
 * remembered, and when a row moves it starts from where it was and glides to where it is now.
 */
function useSlidingRows() {
  const elements = useRef(new Map<string, HTMLLIElement>())
  // Layout positions, unaffected by the rows' own flashing and shaking.
  const positions = useRef(new Map<string, { left: number; top: number }>())
  useLayoutEffect(() => {
    for (const [key, element] of elements.current) {
      const now = { left: element.offsetLeft, top: element.offsetTop }
      const before = positions.current.get(key)
      positions.current.set(key, now)
      if (!before) continue
      const dx = before.left - now.left
      const dy = before.top - now.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      element.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 900, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      )
    }
  })
  return useCallback(
    (key: string) => (element: HTMLLIElement | null) => {
      if (element) elements.current.set(key, element)
      else elements.current.delete(key)
    },
    [],
  )
}

/**
 * The ships' icons, rendered once off screen so the radar can paint them: each icon's SVG is turned
 * into an image the canvas can draw.
 */
function IconSprites({
  icons,
  plan,
}: {
  icons: React.RefObject<Map<string, HTMLImageElement>>
  plan: BattlePlan
}) {
  const holder = useRef<HTMLDivElement>(null)
  const unique = useMemo(() => [...new Set(plan.ships.map((ship) => ship.icon))], [plan])
  useEffect(() => {
    const element = holder.current
    if (!element) return
    for (const svg of element.querySelectorAll<SVGElement>('svg[data-icon]')) {
      const id = svg.dataset.icon!
      if (icons.current.has(id)) continue
      const clone = svg.cloneNode(true) as SVGElement
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
      clone.setAttribute('width', '96')
      clone.setAttribute('height', '96')
      clone.setAttribute('fill', 'white')
      clone.setAttribute('color', 'white')
      const image = new Image()
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clone.outerHTML)}`
      icons.current.set(id, image)
    }
  }, [unique, icons])
  return (
    <div ref={holder} aria-hidden className="pointer-events-none absolute size-0 overflow-hidden">
      {unique.map((icon) => (
        <SpriteIcon key={icon} icon={icon} />
      ))}
    </div>
  )
}

function SpriteIcon({ icon }: { icon: string }) {
  const Icon = resolveVehicleIcon(icon)
  return <Icon data-icon={icon} />
}

type View = { scale: number; offset: Vec }

/** The screen transform for a camera: its span of the map fills the radar, centred on its point. */
function fitCamera(size: { width: number; height: number }, camera: Camera): View {
  const factor = Math.min(size.width / camera.span, size.height / (camera.span * (2 / 3))) || 0
  return {
    scale: factor,
    offset: {
      x: size.width / 2 - camera.centre.x * factor,
      y: size.height / 2 - camera.centre.y * factor,
    },
  }
}

const toScreen = (view: View, at: Vec): Vec => add(scale(at, view.scale), view.offset)

function drawBattle(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  view: View,
  time: number,
  avatars: ReadonlyMap<string, HTMLImageElement>,
  icons: ReadonlyMap<string, HTMLImageElement>,
  size: { width: number; height: number },
) {
  context.clearRect(0, 0, size.width, size.height)
  const unitPx = view.scale
  drawSchematic(context, view, size, clamp01(time / 1.2))
  const centre = toScreen(view, cameraAt(plan, time).centre)
  const boot = clamp01(time / 1.6)

  // Range rings, bearings and the sweep.
  context.save()
  context.globalAlpha = boot
  context.strokeStyle = `${RADAR} / 0.14)`
  context.lineWidth = 1
  for (let ring = 1; ring <= 6; ring += 1) {
    context.beginPath()
    context.arc(centre.x, centre.y, ring * 170 * unitPx, 0, Math.PI * 2)
    context.stroke()
  }
  for (let bearing = 0; bearing < 12; bearing += 1) {
    const angle = (bearing / 12) * Math.PI * 2
    context.beginPath()
    context.moveTo(centre.x, centre.y)
    context.lineTo(
      centre.x + Math.cos(angle) * 1100 * unitPx,
      centre.y + Math.sin(angle) * 1100 * unitPx,
    )
    context.stroke()
  }
  // The sweep needs conic gradients, which older Safari lacks; the radar plays without it there.
  if ('createConicGradient' in context) {
    const sweep = context.createConicGradient(time * 1.4, centre.x, centre.y)
    sweep.addColorStop(0, `${RADAR} / 0.22)`)
    sweep.addColorStop(0.07, `${RADAR} / 0.04)`)
    sweep.addColorStop(0.12, `${RADAR} / 0)`)
    sweep.addColorStop(1, `${RADAR} / 0)`)
    context.fillStyle = sweep
    context.beginPath()
    context.arc(centre.x, centre.y, 1100 * unitPx, 0, Math.PI * 2)
    context.fill()
  }
  context.restore()

  drawFortress(context, plan, view, time)

  const poses = new Map(plan.ships.map((ship) => [ship.key, shipPose(plan, ship, time)]))

  // The path each ship has sailed, fading with age.
  for (const ship of plan.ships) {
    const pose = poses.get(ship.key)!
    if (pose.state === 'hidden') continue
    drawTrail(context, plan, ship, view, time)
  }

  drawVolleys(context, plan, view, time)

  for (const ship of plan.ships) {
    drawShip(context, plan, ship, poses.get(ship.key)!, view, time, icons)
  }
  for (const ship of plan.ships) drawExplosion(context, ship, poses.get(ship.key)!, view, time)
  drawMarkers(context, plan, poses, view, time, avatars)

  // A flash across the screen as each ship goes up.
  for (const ship of plan.ships) {
    if (ship.lostAt === undefined) continue
    const since = time - ship.lostAt
    if (since < 0 || since > 0.5) continue
    context.fillStyle = `rgb(255 170 80 / ${0.16 * (1 - since / 0.5)})`
    context.fillRect(0, 0, size.width, size.height)
  }
  drawNames(context, plan, poses, view)

  // Bars close in from the top and bottom while time runs slow.
  const bars = Math.max(
    0,
    ...slowWindows(plan).map(
      (window) =>
        clamp01((time - (window.start - 0.6)) / 0.6) * (1 - clamp01((time - window.end) / 0.6)),
    ),
  )
  if (bars > 0) {
    context.fillStyle = 'rgb(0 0 0 / 0.85)'
    const height = size.height * 0.07 * bars
    context.fillRect(0, 0, size.width, height)
    context.fillRect(0, size.height - height, size.width, height)
  }
}

/**
 * The sky islands as a schematic: a faint grid, then each island's traced outline with a second,
 * inset line and its name.
 */
function drawSchematic(
  context: CanvasRenderingContext2D,
  view: View,
  size: { width: number; height: number },
  fade: number,
) {
  context.save()
  context.globalAlpha = fade
  // Grid every 100 map pixels.
  const step = 100 * view.scale
  context.strokeStyle = `${RADAR} / 0.06)`
  context.lineWidth = 1
  context.beginPath()
  for (let x = view.offset.x % step; x < size.width; x += step) {
    context.moveTo(x, 0)
    context.lineTo(x, size.height)
  }
  for (let y = view.offset.y % step; y < size.height; y += step) {
    context.moveTo(0, y)
    context.lineTo(size.width, y)
  }
  context.stroke()
  for (const outline of Object.values(SKY_ISLAND_OUTLINES)) {
    const points = outline.map(([x, y]) => toScreen(view, { x, y }))
    const centre = scale(
      points.reduce((sum, point) => add(sum, point), { x: 0, y: 0 }),
      1 / points.length,
    )
    traceSmooth(context, points)
    context.fillStyle = `${RADAR} / 0.07)`
    context.fill()
    context.strokeStyle = `${RADAR} / 0.75)`
    context.lineWidth = 2
    context.shadowColor = `${RADAR} / 0.6)`
    context.shadowBlur = 10
    context.stroke()
    context.shadowBlur = 0
    traceSmooth(
      context,
      points.map((point) => lerp(point, centre, 0.08)),
    )
    context.strokeStyle = `${RADAR} / 0.25)`
    context.lineWidth = 1
    context.setLineDash([4, 6])
    context.stroke()
    context.setLineDash([])
  }
  context.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace'
  context.textAlign = 'center'
  context.fillStyle = `${RADAR} / 0.75)`
  for (const ref of ISLAND_LABELS) {
    const at = toScreen(view, point(ref.key))
    context.fillText(located(ref.key).name.toUpperCase().split('').join(' '), at.x, at.y)
  }
  context.restore()
}

/** A closed path through the points, rounded off through each segment's midpoint. */
function traceSmooth(context: CanvasRenderingContext2D, points: readonly Vec[]) {
  const mid = (a: Vec, b: Vec) => lerp(a, b, 0.5)
  const last = points[points.length - 1]!
  const start = mid(last, points[0]!)
  context.beginPath()
  context.moveTo(start.x, start.y)
  points.forEach((corner, index) => {
    const next = points[(index + 1) % points.length]!
    const to = mid(corner, next)
    context.quadraticCurveTo(corner.x, corner.y, to.x, to.y)
  })
  context.closePath()
}

/** The notable ships' names, drawn last so nothing on the radar covers them. */
function drawNames(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  poses: ReadonlyMap<string, ReturnType<typeof shipPose>>,
  view: View,
) {
  context.save()
  context.font = '700 14px ui-monospace, SFMono-Regular, Menlo, monospace'
  context.textAlign = 'center'
  context.lineJoin = 'round'
  for (const ship of plan.ships) {
    if (ship.markers.length === 0) continue
    const pose = poses.get(ship.key)!
    if (pose.state !== 'sailing') continue
    const at = toScreen(view, pose.pos)
    const radius = shipRadius(view, true)
    const label = ship.name.toUpperCase()
    context.lineWidth = 5
    context.strokeStyle = 'rgb(3 10 14 / 0.9)'
    context.strokeText(label, at.x, at.y + radius + 24)
    context.fillStyle = 'rgb(254 243 199)'
    context.fillText(label, at.x, at.y + radius + 24)
  }
  context.restore()
}

/** A ship badge's radius on screen; the ships carrying the party and the commander are larger. */
function shipRadius(view: View, notable: boolean): number {
  return Math.min(26, Math.max(13, 22 * view.scale * 1.4)) * (notable ? 1.45 : 1)
}

function drawLandmark(
  context: CanvasRenderingContext2D,
  at: Vec,
  label: string,
  time: number,
  hostile: boolean,
) {
  const colour = hostile ? 'rgb(190 242 100' : RADAR
  context.save()
  context.strokeStyle = `${colour} / 0.7)`
  context.lineWidth = 1.5
  const pulse = (time * 0.6) % 1
  context.beginPath()
  context.arc(at.x, at.y, 10 + pulse * 30, 0, Math.PI * 2)
  context.strokeStyle = `${colour} / ${0.5 * (1 - pulse)})`
  context.stroke()
  context.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace'
  context.fillStyle = `${colour} / 0.85)`
  context.textAlign = 'center'
  context.fillText(label.toUpperCase().split('').join(' '), at.x, at.y + 46)
  context.restore()
}

/** How long a ship's trail stays visible, in battle seconds. */
const TRAIL_LENGTH = 9
const TRAIL_STEP = 0.2

/** Poses on the trail grid, kept per plan: positions are fixed by time, so each is worked out once. */
const trailPoses = new WeakMap<BattlePlan, Map<string, ReturnType<typeof shipPose>>>()

function trailPose(plan: BattlePlan, ship: BattleShip, step: number) {
  let poses = trailPoses.get(plan)
  if (!poses) {
    poses = new Map()
    trailPoses.set(plan, poses)
  }
  const key = `${ship.key}:${step}`
  let pose = poses.get(key)
  if (!pose) {
    pose = shipPose(plan, ship, step * TRAIL_STEP)
    poses.set(key, pose)
  }
  return pose
}

function drawTrail(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  ship: BattleShip,
  view: View,
  time: number,
) {
  const end = ship.lostAt === undefined ? time : Math.min(time, ship.lostAt)
  // Wrecks' trails fade away after they go down.
  const fade = ship.lostAt === undefined ? 1 : 1 - clamp01((time - ship.lostAt) / 3)
  const first = Math.ceil(Math.max(ship.launchAt, time - TRAIL_LENGTH) / TRAIL_STEP)
  const last = Math.floor(end / TRAIL_STEP)
  if (last <= first || fade <= 0) return
  context.save()
  context.lineCap = 'round'
  context.lineWidth = Math.max(1.5, 3 * view.scale * 2)
  let previous = trailPose(plan, ship, first)
  for (let step = first + 1; step <= last; step += 1) {
    const pose = trailPose(plan, ship, step)
    const alpha = 0.55 * (1 - clamp01((time - step * TRAIL_STEP) / TRAIL_LENGTH)) * fade
    if (alpha > 0.01) {
      const from = toScreen(view, previous.pos)
      const to = toScreen(view, pose.pos)
      context.strokeStyle = withAlpha(SIDE_COLOURS[pose.side]!, alpha)
      context.beginPath()
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
      context.stroke()
    }
    previous = pose
  }
  context.restore()
}

function drawShip(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  ship: BattleShip,
  pose: ReturnType<typeof shipPose>,
  view: View,
  time: number,
  icons: ReadonlyMap<string, HTMLImageElement>,
) {
  if (pose.state === 'hidden') return
  const at = toScreen(view, pose.pos)
  // The ships that carry the party and the commander stand out: larger, ringed in gold, named.
  const notable = ship.markers.length > 0
  const radius = shipRadius(view, notable)
  const colour = SIDE_COLOURS[pose.side]!
  const turning = ship.turnAt !== undefined && time >= ship.turnAt && time < ship.turnAt + 0.6
  const icon = icons.get(ship.icon)
  context.save()
  context.translate(at.x, at.y)
  if (pose.state === 'wreck') {
    // A lost ship drops away, shrinking and fading until it is gone.
    if (pose.sinking >= 1) {
      context.restore()
      return
    }
    const shrink = 1 - pose.sinking * 0.8
    context.globalAlpha = 1 - pose.sinking
    context.rotate(pose.sinking * 1.4)
    context.fillStyle = 'rgb(15 23 42 / 0.9)'
    context.strokeStyle = 'rgb(251 146 60 / 0.8)'
    context.lineWidth = 2
    context.beginPath()
    context.arc(0, 0, radius * shrink, 0, Math.PI * 2)
    context.fill()
    context.stroke()
    if (icon?.complete) {
      context.globalAlpha *= 0.6
      context.drawImage(
        icon,
        -radius * 0.6 * shrink,
        -radius * 0.6 * shrink,
        radius * 1.2 * shrink,
        radius * 1.2 * shrink,
      )
    }
    context.restore()
    return
  }
  // Heading: a pointer on the rim of the badge.
  const angle = Math.atan2(pose.heading.y, pose.heading.x)
  context.save()
  context.rotate(angle)
  context.fillStyle = colour
  context.beginPath()
  context.moveTo(radius + 9, 0)
  context.lineTo(radius - 1, -6)
  context.lineTo(radius - 1, 6)
  context.closePath()
  context.fill()
  context.restore()
  context.shadowColor = turning ? 'white' : colour
  context.shadowBlur = turning ? 34 : 16
  context.fillStyle = 'rgb(8 15 28 / 0.92)'
  context.strokeStyle = turning ? 'white' : colour
  context.lineWidth = 2.5
  context.beginPath()
  context.arc(0, 0, radius, 0, Math.PI * 2)
  context.fill()
  context.stroke()
  context.shadowBlur = 0
  if (icon?.complete && icon.naturalWidth > 0) {
    context.drawImage(icon, -radius * 0.62, -radius * 0.62, radius * 1.24, radius * 1.24)
  }
  if (notable) {
    context.strokeStyle = 'rgb(252 211 77 / 0.9)'
    context.shadowColor = 'rgb(252 211 77)'
    context.shadowBlur = 18
    context.lineWidth = 2
    context.beginPath()
    context.arc(0, 0, radius + 6, 0, Math.PI * 2)
    context.stroke()
    context.shadowBlur = 0
  }
  context.restore()
  // A muzzle flash as each volley leaves.
  for (const volley of plan.volleys) {
    if (volley.from !== ship.key) continue
    const since = time - volley.at
    if (since < 0 || since > 0.12) continue
    context.fillStyle = `rgb(253 224 71 / ${0.7 * (1 - since / 0.12) * (1 - 0.88 * quietAt(plan, time))})`
    context.beginPath()
    context.arc(at.x, at.y, radius * 1.15, 0, Math.PI * 2)
    context.fill()
  }
}

function drawVolleys(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  view: View,
  time: number,
) {
  // While the party is fired across, every other shot fades right down.
  context.save()
  context.globalAlpha = 1 - 0.88 * quietAt(plan, time)
  drawVolleysAt(context, plan, view, time)
  context.restore()
}

/** How far the rest of the battle is hushed for the crossing: 0 normally, 1 during it. */
function quietAt(plan: BattlePlan, time: number): number {
  const { start, end } = plan.times.slow
  return clamp01((time - (start - 0.4)) / 0.4) * (1 - clamp01((time - end) / 0.6))
}

function drawVolleysAt(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  view: View,
  time: number,
) {
  for (const volley of plan.volleys) {
    const since = time - volley.at
    if (since < 0 || since > volley.flight + 0.35) continue
    const random = mulberry32(volley.seed)
    const from = pointOf(plan, volley.from, volley.at)
    // Shots at the fortress land anywhere on its walls, not on one spot.
    const spread =
      volley.to === FORTRESS
        ? { x: (random() - 0.5) * FORTRESS_SIZE * 0.5, y: (random() - 0.5) * FORTRESS_SIZE * 0.35 }
        : { x: 0, y: 0 }
    const to = add(pointOf(plan, volley.to, volley.at + volley.flight), spread)
    if (volley.kind === 'beam') {
      const fade = 1 - clamp01(since / (volley.flight + 0.35))
      const a = toScreen(view, from)
      const b = toScreen(view, to)
      context.save()
      context.strokeStyle = `rgb(190 242 100 / ${0.9 * fade})`
      context.shadowColor = 'rgb(163 230 53)'
      context.shadowBlur = 24
      context.lineWidth = 5 * fade + 1
      context.beginPath()
      context.moveTo(a.x, a.y)
      context.lineTo(b.x, b.y)
      context.stroke()
      context.fillStyle = `rgb(217 249 157 / ${fade})`
      context.beginPath()
      context.arc(b.x, b.y, 10 * fade + 2, 0, Math.PI * 2)
      context.fill()
      context.restore()
      continue
    }
    if (volley.kind === 'heavy') {
      const progress = since / volley.flight
      if (progress <= 1) {
        for (let trail = 6; trail >= 0; trail -= 1) {
          const k = clamp01(progress - trail * 0.03)
          const at = toScreen(view, curve(from, to, k, 0.35))
          const radius = (trail === 0 ? 8 : 6 - trail * 0.6) * Math.max(1, view.scale * 1.4)
          context.fillStyle =
            trail === 0 ? 'rgb(255 247 220)' : `rgb(251 146 60 / ${0.5 * (1 - trail / 7)})`
          context.shadowColor = 'rgb(251 146 60)'
          context.shadowBlur = trail === 0 ? 26 : 0
          context.beginPath()
          context.arc(at.x, at.y, Math.max(1, radius), 0, Math.PI * 2)
          context.fill()
        }
        context.shadowBlur = 0
      } else {
        const after = (since - volley.flight) / 0.35
        const at = toScreen(view, to)
        context.strokeStyle = `rgb(253 186 116 / ${1 - after})`
        context.lineWidth = 3
        context.beginPath()
        context.arc(at.x, at.y, 6 + after * 40 * Math.max(1, view.scale * 1.5), 0, Math.PI * 2)
        context.stroke()
      }
      continue
    }
    for (let shot = 0; shot < volley.count; shot += 1) {
      const delay = shot * 0.045
      const jitter = { x: (random() - 0.5) * 46, y: (random() - 0.5) * 46 }
      const progress = (since - delay) / volley.flight
      if (progress < 0) continue
      const target = add(to, jitter)
      if (progress <= 1) {
        const head = toScreen(view, curve(from, target, progress, 0.08))
        const tail = toScreen(view, curve(from, target, Math.max(0, progress - 0.12), 0.08))
        context.strokeStyle = 'rgb(254 240 138 / 0.95)'
        context.shadowColor = 'rgb(250 204 21)'
        context.shadowBlur = 8
        context.lineWidth = 2.2
        context.beginPath()
        context.moveTo(tail.x, tail.y)
        context.lineTo(head.x, head.y)
        context.stroke()
        context.shadowBlur = 0
      } else if (progress < 1.4) {
        const spark = (progress - 1) / 0.4
        const at = toScreen(view, target)
        context.fillStyle = `rgb(254 215 170 / ${1 - spark})`
        context.beginPath()
        context.arc(at.x, at.y, 1.5 + spark * 4, 0, Math.PI * 2)
        context.fill()
      }
    }
  }
}

function drawExplosion(
  context: CanvasRenderingContext2D,
  ship: BattleShip,
  pose: ReturnType<typeof shipPose>,
  view: View,
  time: number,
) {
  if (ship.lostAt === undefined) return
  const since = time - ship.lostAt
  if (since < 0 || since > 1.6) return
  const at = toScreen(view, pose.pos)
  const grow = Math.max(1, view.scale * 1.5)
  const k = since / 1.6
  const fireball = context.createRadialGradient(at.x, at.y, 0, at.x, at.y, (14 + 40 * k) * grow)
  fireball.addColorStop(0, `rgb(255 255 240 / ${1 - k})`)
  fireball.addColorStop(0.35, `rgb(251 146 60 / ${0.9 * (1 - k)})`)
  fireball.addColorStop(1, 'rgb(220 38 38 / 0)')
  context.fillStyle = fireball
  context.beginPath()
  context.arc(at.x, at.y, (14 + 40 * k) * grow, 0, Math.PI * 2)
  context.fill()
  context.strokeStyle = `rgb(255 237 213 / ${0.8 * (1 - k)})`
  context.lineWidth = 2
  context.beginPath()
  context.arc(at.x, at.y, (10 + 110 * easeOutCubic(k)) * grow, 0, Math.PI * 2)
  context.stroke()
  const random = mulberry32(ship.key.length * 977 + Math.round(ship.lostAt * 100))
  for (let piece = 0; piece < 16; piece += 1) {
    const angle = random() * Math.PI * 2
    const speed = 30 + random() * 70
    const debris = {
      x: at.x + Math.cos(angle) * speed * since * grow,
      y: at.y + Math.sin(angle) * speed * since * grow + 30 * since * since * grow,
    }
    context.fillStyle = `rgb(253 186 116 / ${1 - k})`
    context.fillRect(debris.x, debris.y, 2.5, 2.5)
  }
}

function drawMarkers(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  poses: ReadonlyMap<string, ReturnType<typeof shipPose>>,
  view: View,
  time: number,
  avatars: ReadonlyMap<string, HTMLImageElement>,
) {
  const radius = Math.max(12, 15 * view.scale * 1.6)
  const hostAt = (key: string) => pointOf(plan, key, time)
  // Each portrait sits on a ship, or is being fired across as a shot.
  const aboard = new Map<string, { avatar: string; alpha: number }[]>()
  const shots: { at: Vec; trail: Vec[] }[] = []
  for (const ship of plan.ships) {
    for (const marker of ship.markers) {
      for (const avatar of marker.avatars) {
        const moves = plan.crossings.filter(
          (entry) => entry.marker === marker.id && entry.avatar === avatar,
        )
        const moving = moves.find(
          (entry) => entry.kind === 'shot' && time >= entry.at && time < entry.at + entry.duration,
        )
        if (moving) {
          const progress = (time - moving.at) / moving.duration
          const path = (k: number) =>
            curve(hostAt(moving.from), hostAt(moving.to), easeInOutQuad(k), -0.5)
          shots.push({
            at: path(progress),
            trail: [0.04, 0.08, 0.12, 0.16, 0.2].map((lag) => path(Math.max(0, progress - lag))),
          })
          continue
        }
        // Before its first moment the portrait is not on the radar yet.
        if (moves.length > 0 && !moves.some((entry) => time >= entry.at)) continue
        const started = moves.filter((entry) => time >= entry.at)
        const last = started.at(-1)
        const host = last?.to ?? ship.key
        if (poses.get(host)?.state !== 'sailing') continue
        // A portrait fades in aboard the flagship, and again where its shot lands.
        const alpha =
          last?.kind === 'shot'
            ? clamp01((time - last.at - last.duration) / PORTRAIT_FADE)
            : last
              ? clamp01((time - last.at) / last.duration)
              : 1
        aboard.set(host, [...(aboard.get(host) ?? []), { avatar, alpha }])
      }
    }
  }
  for (const [host, list] of aboard) {
    const screen = toScreen(view, hostAt(host))
    list.forEach(({ avatar, alpha }, index) => {
      const x = screen.x + (index - (list.length - 1) / 2) * radius * 0.85
      drawPortrait(context, avatars.get(avatar), x, screen.y - radius * 2.3, radius, alpha)
    })
  }
  // The party is fired across as large shots, styled like the heavy shots but bigger: a white-hot
  // ball with a fiery tail. Their portraits appear when they land.
  for (const { at, trail } of shots) {
    const head = toScreen(view, at)
    const size = Math.max(9, radius * 0.75)
    context.save()
    trail.forEach((point, index) => {
      const screen = toScreen(view, point)
      context.fillStyle = `rgb(251 146 60 / ${0.55 * (1 - index / trail.length)})`
      context.beginPath()
      context.arc(screen.x, screen.y, size * (0.9 - index * 0.13), 0, Math.PI * 2)
      context.fill()
    })
    context.shadowColor = 'rgb(251 191 36)'
    context.shadowBlur = 40
    context.fillStyle = 'rgb(255 247 220)'
    context.beginPath()
    context.arc(head.x, head.y, size, 0, Math.PI * 2)
    context.fill()
    context.restore()
  }
  // A burst where each shot lands.
  for (const shot of plan.crossings) {
    if (shot.kind !== 'shot') continue
    const since = time - shot.at - shot.duration
    if (since < 0 || since > 0.6) continue
    const landing = toScreen(view, hostAt(shot.to))
    context.strokeStyle = `rgb(253 230 138 / ${1 - since / 0.6})`
    context.lineWidth = 3
    context.beginPath()
    context.arc(landing.x, landing.y, radius * (1 + since * 5), 0, Math.PI * 2)
    context.stroke()
  }
}

function drawPortrait(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | undefined,
  x: number,
  y: number,
  radius: number,
  alpha = 1,
) {
  if (!image?.complete || image.naturalWidth === 0 || alpha <= 0) return
  context.save()
  context.globalAlpha = alpha
  context.shadowColor = 'rgb(52 211 153)'
  context.shadowBlur = 16
  context.fillStyle = 'rgb(52 211 153)'
  context.beginPath()
  context.arc(x, y, radius + 2.5, 0, Math.PI * 2)
  context.fill()
  context.shadowBlur = 0
  context.beginPath()
  context.arc(x, y, radius, 0, Math.PI * 2)
  context.clip()
  context.drawImage(image, x - radius, y - radius, radius * 2, radius * 2)
  context.restore()
}

function drawFortress(
  context: CanvasRenderingContext2D,
  plan: BattlePlan,
  view: View,
  time: number,
) {
  const at = toScreen(view, fortressAt(plan, time))
  const size = FORTRESS_SIZE * view.scale
  const lime = 'rgb(190 242 100'
  // Its wake along its course.
  context.save()
  context.setLineDash([6, 8])
  context.strokeStyle = `${lime} / 0.35)`
  context.lineWidth = 2
  const start = toScreen(view, fortressAt(plan, 0))
  context.beginPath()
  context.moveTo(start.x, start.y)
  context.lineTo(at.x, at.y)
  context.stroke()
  context.setLineDash([])
  // A floating rock with a walled keep and spires, as a schematic glyph.
  context.translate(at.x, at.y)
  const half = size / 2
  context.shadowColor = `${lime} / 0.8)`
  context.shadowBlur = 16
  context.strokeStyle = `${lime} / 0.95)`
  context.fillStyle = `${lime} / 0.1)`
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(-half, 0)
  context.lineTo(half, 0)
  context.lineTo(half * 0.55, half * 0.45)
  context.lineTo(half * 0.15, half * 0.95)
  context.lineTo(-half * 0.2, half * 0.6)
  context.lineTo(-half * 0.6, half * 0.5)
  context.closePath()
  context.fill()
  context.stroke()
  context.beginPath()
  context.moveTo(-half * 0.8, 0)
  context.lineTo(-half * 0.8, -half * 0.25)
  for (const x of [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
    const top = Math.abs(x) < 0.25 ? -0.75 : -0.35
    context.lineTo(half * (x - 0.1), -half * 0.25)
    context.lineTo(half * x, half * top)
    context.lineTo(half * (x + 0.1), -half * 0.25)
  }
  context.lineTo(half * 0.8, -half * 0.25)
  context.lineTo(half * 0.8, 0)
  context.stroke()
  context.restore()
  // It glows hot where shots have just landed.
  const hits = plan.volleys.filter((volley) => {
    if (volley.to !== FORTRESS) return false
    const since = time - volley.at - volley.flight
    return since >= 0 && since < 0.3
  }).length
  if (hits > 0) {
    const glow = context.createRadialGradient(at.x, at.y, 0, at.x, at.y, size * 0.6)
    glow.addColorStop(0, `rgb(251 146 60 / ${Math.min(0.45, hits * 0.08)})`)
    glow.addColorStop(1, 'rgb(251 146 60 / 0)')
    context.fillStyle = glow
    context.beginPath()
    context.arc(at.x, at.y, size * 0.6, 0, Math.PI * 2)
    context.fill()
  }
  drawLandmark(context, { x: at.x, y: at.y + size * 0.55 }, 'Flying fortress', time * 0.5, true)
}

function withAlpha(hex: string, alpha: number): string {
  const value = Number.parseInt(hex.slice(1), 16)
  return `rgb(${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255} / ${alpha})`
}

const easeOutCubic = (k: number) => 1 - (1 - k) ** 3
const easeInOutQuad = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2)

function formatClock(seconds: number): string {
  const whole = Math.floor(seconds)
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`
}

function useElementSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return size
}

/**
 * The battle's clock in battle seconds, slow motion included. R restarts it. The replay is
 * something the viewer chose to watch, so it plays even with reduced motion turned on; iPhones
 * with Reduce Motion would otherwise only ever show the final frame.
 */
function useBattleClock(plan: BattlePlan) {
  const clock = useMemo(() => {
    let start = performance.now()
    return {
      now: () => {
        const real = Math.min(playbackLength(plan), (performance.now() - start) / 1000)
        return battleTimeAt(plan, real)
      },
      restart: () => {
        start = performance.now()
      },
    }
  }, [plan])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'r' || event.key === 'R') clock.restart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [clock])
  return clock
}

function useAvatarImages(plan: BattlePlan) {
  const images = useRef(new Map<string, HTMLImageElement>())
  useEffect(() => {
    for (const ship of plan.ships) {
      for (const src of ship.markers.flatMap((marker) => marker.avatars)) {
        if (images.current.has(src)) continue
        const image = new Image()
        image.src = publicAssetUrl(src)
        images.current.set(src, image)
      }
    }
  }, [plan])
  return images
}
