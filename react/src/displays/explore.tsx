import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { buildWeb, type Web, type WebNode } from '../dataFunctions/web'
import { linkName } from '../dataFunctions/lookup'
import { intentionName, isIntentionId } from '../types/intention'
import { CORRESPONDENCE_ORDER } from '../components/constants'

// ----------------------------------------  LAYOUT CONSTANTS  ---------------------------------
export const MAX_CENTERS = 10
const CENTER_RADIUS = 48
const NODE_RADIUS = 8
const SHARED_GROWTH = 3
const CENTER_CLEARANCE = 110
const NODE_SPACING = 26
const RING_GAP = 24
const SECTOR_GAP = 0.06
const DISC_GAP = 16
const VIEW_MARGIN = 80
const LABEL_LIMIT = 60
const MIN_VIEW = 150
const MAX_VIEW = 12000

const KIND_ORDER: string[] = ['intention', ...CORRESPONDENCE_ORDER]

type Point = { x: number; y: number }
type View = { x: number; y: number; w: number; h: number }
type Drag = { x: number; y: number; view: View; scale: number; moved: boolean }
type Disc = Point & { key: string; ids: string[]; radius: number; fixed: boolean }

// ----------------------------------------  NODE LOOKS  ---------------------------------
function nodeKind(id: string) {
	return isIntentionId(id) ? 'intention' : id.split(':')[0]
}

function nodeLabel(id: string) {
	if (isIntentionId(id)) return intentionName(id)
	return linkName(id) ?? id.split(':')[1]?.replace(/_/g, ' ') ?? id
}

function kindRank(id: string) {
	const rank = KIND_ORDER.indexOf(nodeKind(id))
	return rank === -1 ? KIND_ORDER.length : rank
}

function byKindThenName(a: string, b: string) {
	return kindRank(a) - kindRank(b) || nodeLabel(a).localeCompare(nodeLabel(b))
}

function childrenOf(web: Web): WebNode[] {
	const hubIds = new Set(web.hubs)
	return web.nodes.filter((node) => !hubIds.has(node.id))
}

// ----------------------------------------  KIND FILTER  ---------------------------------
function withoutKinds(web: Web, hidden: Set<string>): Web {
	if (hidden.size === 0) return web
	const hubIds = new Set(web.hubs)
	const keep = (id: string) => hubIds.has(id) || !hidden.has(nodeKind(id))
	return {
		hubs: web.hubs,
		nodes: web.nodes.filter((node) => keep(node.id)),
		edges: web.edges.filter((edge) => keep(edge.source) && keep(edge.target)),
	}
}

function kindCounts(web: Web): [string, number][] {
	return groupByKind(childrenOf(web).map((node) => node.id)).map((ids) => [nodeKind(ids[0]), ids.length])
}

function groupByKind(ids: string[]): string[][] {
	const groups = new Map<string, string[]>()
	for (const id of [...ids].sort(byKindThenName)) {
		const kind = nodeKind(id)
		const group = groups.get(kind)
		if (group) group.push(id)
		else groups.set(kind, [id])
	}
	return [...groups.values()]
}

// ----------------------------------------  LAYOUT  ---------------------------------
function layoutWeb(web: Web): Map<string, Point> {
	const positions = new Map<string, Point>()
	const hubs = web.hubs
	const children = childrenOf(web)
	if (hubs.length === 0) return positions

	if (hubs.length === 1) {
		positions.set(hubs[0], { x: 0, y: 0 })
		petals(children.map((node) => node.id), { x: 0, y: 0 }, -Math.PI / 2, (Math.PI * 3) / 2, positions)
		return positions
	}

	const groups = groupByCenters(children, hubs)
	const solo = (hub: string) => groups.get(hub) ?? []
	const sharedKeys = [...groups.keys()].filter((key) => key.includes('|'))
	const fanReach = Math.max(0, ...hubs.map((hub) => petals(solo(hub), { x: 0, y: 0 }, 0, Math.PI, new Map())))

	const hubPoints = placeCenters(hubs.length, fanReach, sharedKeys.map((key) => discRadius(groups.get(key)?.length ?? 0)))
	hubs.forEach((hub, i) => positions.set(hub, hubPoints[i]))

	const fullKey = hubs.join('|')
	const discs: Disc[] = sharedKeys.map((key) => {
		const ids = groups.get(key) ?? []
		const members = key.split('|').map((hub) => hubPoints[hubs.indexOf(hub)])
		return { key, ids, radius: discRadius(ids.length), fixed: key === fullKey, ...centroid(members) }
	})
	separate(discs, hubPoints)
	for (const disc of discs) sunflower(disc.ids, disc, positions)

	hubs.forEach((hub, i) => {
		const point = hubPoints[i]
		const outward = Math.atan2(point.y, point.x)
		petals(solo(hub), point, outward - Math.PI / 2, outward + Math.PI / 2, positions)
	})
	return positions
}

function groupByCenters(children: WebNode[], hubs: string[]): Map<string, string[]> {
	const groups = new Map<string, string[]>()
	for (const node of children) {
		const key = hubs.filter((hub) => node.belongsTo.includes(hub)).join('|')
		const group = groups.get(key)
		if (group) group.push(node.id)
		else groups.set(key, [node.id])
	}
	return groups
}

function placeCenters(count: number, fanReach: number, discRadii: number[]): Point[] {
	const biggestDisc = Math.max(0, ...discRadii)
	if (count === 2) {
		const half = Math.max(260, biggestDisc + CENTER_CLEARANCE + 40)
		return [{ x: -half, y: 0 }, { x: half, y: 0 }]
	}
	const discArea = Math.sqrt(discRadii.reduce((sum, radius) => sum + radius * radius, 0))
	const radius = Math.max(
		340,
		(fanReach + NODE_SPACING) / Math.sin(Math.PI / count),
		discArea * 1.5 + CENTER_CLEARANCE + 60,
		biggestDisc + CENTER_CLEARANCE + 40,
	)
	return Array.from({ length: count }, (_, i) => {
		const angle = -Math.PI / 2 + (Math.PI * 2 * i) / count
		return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius }
	})
}

function petals(ids: string[], origin: Point, start: number, end: number, positions: Map<string, Point>): number {
	if (ids.length === 0) return 0
	const groups = groupByKind(ids)
	const usable = end - start - SECTOR_GAP * groups.length
	let angle = start + SECTOR_GAP / 2
	let reach = 0
	for (const group of groups) {
		const width = (usable * group.length) / ids.length
		reach = Math.max(reach, fillSector(group, origin, angle, angle + width, positions))
		angle += width + SECTOR_GAP
	}
	return reach
}

function fillSector(ids: string[], origin: Point, start: number, end: number, positions: Map<string, Point>): number {
	let radius = CENTER_CLEARANCE
	let placed = 0
	while (placed < ids.length) {
		const capacity = Math.max(1, Math.floor(((end - start) * radius) / NODE_SPACING))
		const row = ids.slice(placed, placed + capacity)
		const step = (end - start) / row.length
		row.forEach((id, i) => {
			const angle = start + step * (i + 0.5)
			positions.set(id, { x: origin.x + Math.cos(angle) * radius, y: origin.y + Math.sin(angle) * radius })
		})
		placed += row.length
		radius += RING_GAP
	}
	return radius - RING_GAP
}

function discRadius(count: number) {
	return count === 0 ? 0 : NODE_SPACING * 0.62 * Math.sqrt(count + 0.5) + NODE_SPACING / 2
}

function sunflower(ids: string[], origin: Point, positions: Map<string, Point>) {
	const golden = Math.PI * (3 - Math.sqrt(5))
	;[...ids].sort(byKindThenName).forEach((id, i) => {
		const radius = NODE_SPACING * 0.62 * Math.sqrt(i + 0.5)
		const angle = i * golden
		positions.set(id, { x: origin.x + Math.cos(angle) * radius, y: origin.y + Math.sin(angle) * radius })
	})
}

function centroid(points: Point[]): Point {
	return {
		x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
		y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
	}
}

function separate(discs: Disc[], hubPoints: Point[]) {
	for (let round = 0; round < 300; round++) {
		let moved = false
		for (let a = 0; a < discs.length; a++) {
			for (let b = a + 1; b < discs.length; b++) moved = repel(discs[a], discs[b]) || moved
			if (discs[a].fixed) continue
			for (const hub of hubPoints) moved = clear(discs[a], hub, discs[a].radius + CENTER_CLEARANCE) || moved
		}
		if (!moved) return
	}
}

function repel(a: Disc, b: Disc): boolean {
	let dx = b.x - a.x
	let dy = b.y - a.y
	let distance = Math.hypot(dx, dy)
	const needed = a.radius + b.radius + DISC_GAP
	if (distance >= needed) return false
	if (distance < 0.01) {
		dx = Math.cos(a.ids.length + b.ids.length)
		dy = Math.sin(a.ids.length + b.ids.length)
		distance = 1
	}
	const push = (needed - distance) / distance
	const share = a.fixed ? 0 : b.fixed ? 1 : 0.5
	a.x -= dx * push * share
	a.y -= dy * push * share
	b.x += dx * push * (1 - share)
	b.y += dy * push * (1 - share)
	return true
}

function clear(disc: Disc, point: Point, needed: number): boolean {
	const dx = disc.x - point.x
	const dy = disc.y - point.y
	const distance = Math.hypot(dx, dy) || 1
	if (distance >= needed) return false
	disc.x += (dx / distance) * (needed - distance)
	disc.y += (dy / distance) * (needed - distance)
	return true
}

// ----------------------------------------  VIEW  ---------------------------------
function fitView(positions: Map<string, Point>): View {
	const points = [...positions.values()]
	const reach = Math.max(CENTER_RADIUS, ...points.map((point) => Math.max(Math.abs(point.x), Math.abs(point.y)))) + VIEW_MARGIN
	return { x: -reach, y: -reach, w: reach * 2, h: reach * 2 }
}

function zoomAt(view: View, factor: number, focus: Point): View {
	const w = Math.min(MAX_VIEW, Math.max(MIN_VIEW, view.w * factor))
	const scale = w / view.w
	return {
		x: focus.x - (focus.x - view.x) * scale,
		y: focus.y - (focus.y - view.y) * scale,
		w,
		h: view.h * scale,
	}
}

function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Point {
	const matrix = svg.getScreenCTM()
	if (!matrix) return { x: 0, y: 0 }
	const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse())
	return { x: point.x, y: point.y }
}

// ----------------------------------------  EXPLORE PAGE  ---------------------------------
type ExplorePageProps = {
	centerIds: string[]
	coreOnly: boolean
	onToggleCore: (coreOnly: boolean) => void
	hiddenKinds: Set<string>
	onToggleKind: (kind: string) => void
	onRecenter: (id: string) => void
	onAddCenter: (id: string) => void
	onRemoveCenter: (id: string) => void
	onOpen: (id: string) => void
}

export function ExplorePage({
	centerIds,
	coreOnly,
	onToggleCore,
	hiddenKinds,
	onToggleKind,
	onRecenter,
	onAddCenter,
	onRemoveCenter,
	onOpen,
}: ExplorePageProps) {
	const fullWeb = useMemo(
		() => buildWeb(centerIds.map((id) => ({ id, belongsTo: [], x: 0, y: 0 })), coreOnly),
		[centerIds, coreOnly],
	)
	const kinds = useMemo(() => kindCounts(fullWeb), [fullWeb])
	const web = useMemo(() => withoutKinds(fullWeb, hiddenKinds), [fullWeb, hiddenKinds])
	const positions = useMemo(() => layoutWeb(web), [web])
	const fitted = useMemo(() => fitView(positions), [positions])
	const [view, setView] = useState(fitted)
	const [hovered, setHovered] = useState<string | null>(null)
	const svgRef = useRef<SVGSVGElement>(null)
	const drag = useRef<Drag | null>(null)

	useEffect(() => {
		const svg = svgRef.current
		if (!svg) return
		const onWheel = (event: WheelEvent) => {
			event.preventDefault()
			const focus = toSvgPoint(svg, event.clientX, event.clientY)
			setView((current) => zoomAt(current, Math.exp(event.deltaY * 0.0015), focus))
		}
		svg.addEventListener('wheel', onWheel, { passive: false })
		return () => svg.removeEventListener('wheel', onWheel)
	}, [])

	const startDrag = (event: PointerEvent<SVGSVGElement>) => {
		const matrix = event.currentTarget.getScreenCTM()
		if (matrix) drag.current = { x: event.clientX, y: event.clientY, view, scale: matrix.a, moved: false }
	}

	const moveDrag = (event: PointerEvent<SVGSVGElement>) => {
		const start = drag.current
		if (!start) return
		const dx = event.clientX - start.x
		const dy = event.clientY - start.y
		if (!start.moved && Math.hypot(dx, dy) < 4) return
		if (!start.moved) {
			start.moved = true
			event.currentTarget.setPointerCapture(event.pointerId)
		}
		setView({ ...start.view, x: start.view.x - dx / start.scale, y: start.view.y - dy / start.scale })
	}

	const endDrag = () => {
		drag.current = null
	}

	const multiple = centerIds.length > 1
	const canAdd = centerIds.length < MAX_CENTERS
	const children = childrenOf(web)
	const sharedByAll = multiple ? children.filter((node) => centerIds.every((id) => node.belongsTo.includes(id))).length : 0
	const sharedCount = children.filter((node) => node.belongsTo.length > 1).length
	const showLabels = children.length <= LABEL_LIMIT || view.w <= fitted.w / 2
	const showSharedLabels = multiple && sharedCount <= LABEL_LIMIT

	const clickChild = (id: string) => (event: MouseEvent | KeyboardEvent) => {
		if (event.shiftKey && canAdd) onAddCenter(id)
		else onRecenter(id)
	}

	const summary = multiple
		? `${children.length} connections · ${sharedCount} shared · ${sharedByAll} shared by all`
		: `${children.length} connections`
	const hint = canAdd
		? 'click a dot to centre on it · shift-click or search to add it · click a centre for details · scroll to zoom, drag to pan'
		: 'click a dot to centre on it · click a centre for details · scroll to zoom, drag to pan'

	return (
		<section className="explore-page">
			<header className="explore-header">
				<div>
					<ul className="tag-list explore-centers" aria-label="Centres">
						{centerIds.map((id) => (
							<li key={id} className="tag center-chip">
								<span className="item-kind">{nodeKind(id)}</span>
								<span>{nodeLabel(id)}</span>
								{multiple && (
									<button type="button" className="center-remove" aria-label={`Remove ${nodeLabel(id)}`} onClick={() => onRemoveCenter(id)}>
										×
									</button>
								)}
							</li>
						))}
					</ul>
					<p className="explore-hint">{`${summary} · ${hint}`}</p>
				</div>
				<div className="explore-controls">
					<div className="toggle" role="group" aria-label="Which connections to show">
						<button type="button" aria-pressed={coreOnly} onClick={() => onToggleCore(true)}>
							Core
						</button>
						<button type="button" aria-pressed={!coreOnly} onClick={() => onToggleCore(false)}>
							All
						</button>
					</div>
					<button type="button" className="item-button" onClick={() => setView(fitted)}>
						Fit to screen
					</button>
				</div>
			</header>

			<ul className="tag-list kind-filter" aria-label="Kinds to show">
				{kinds.map(([kind, count]) => (
					<li key={kind}>
						<button type="button" className="tag kind-chip" aria-pressed={!hiddenKinds.has(kind)} onClick={() => onToggleKind(kind)}>
							<svg className={`kind-swatch web-node kind-${kind}`} viewBox="0 0 10 10" aria-hidden="true">
								<circle cx="5" cy="5" r="5" />
							</svg>
							{`${kind} (${count})`}
						</button>
					</li>
				))}
			</ul>

			<svg
				ref={svgRef}
				className="web-canvas"
				viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
				onPointerDown={startDrag}
				onPointerMove={moveDrag}
				onPointerUp={endDrag}
				onPointerCancel={endDrag}
			>
				<g>
					{web.edges.map((edge) => {
						const from = positions.get(edge.source)
						const to = positions.get(edge.target)
						if (!from || !to) return null
						const lit = hovered !== null && (edge.source === hovered || edge.target === hovered)
						return (
							<line key={edge.id} className={lit ? 'web-edge is-hovered' : 'web-edge'} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
						)
					})}
				</g>
				<g>
					{children.map((node) => {
						const shared = node.belongsTo.length > 1
						return (
							<WebDot
								key={node.id}
								id={node.id}
								point={positions.get(node.id)}
								radius={NODE_RADIUS + SHARED_GROWTH * (node.belongsTo.length - 1)}
								shared={shared}
								showLabel={showLabels || hovered === node.id || (shared && showSharedLabels)}
								onActivate={clickChild(node.id)}
								onHover={setHovered}
							/>
						)
					})}
					{centerIds.map((id) => (
						<WebDot
							key={id}
							id={id}
							point={positions.get(id)}
							radius={CENTER_RADIUS}
							isCenter
							showLabel
							onActivate={() => onOpen(id)}
							onHover={setHovered}
						/>
					))}
				</g>
			</svg>
		</section>
	)
}

// ----------------------------------------  WEB DOT  ---------------------------------
type WebDotProps = {
	id: string
	point: Point | undefined
	radius: number
	isCenter?: boolean
	shared?: boolean
	showLabel: boolean
	onActivate: (event: MouseEvent | KeyboardEvent) => void
	onHover: (id: string | null) => void
}

function WebDot({ id, point, radius, isCenter = false, shared = false, showLabel, onActivate, onHover }: WebDotProps) {
	if (!point) return null
	const label = nodeLabel(id)
	const classes = ['web-node', `kind-${nodeKind(id)}`, isCenter && 'is-center', shared && 'is-shared'].filter(Boolean).join(' ')

	const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault()
			onActivate(event)
		}
	}

	return (
		<g
			className={classes}
			transform={`translate(${point.x} ${point.y})`}
			role="button"
			tabIndex={0}
			aria-label={isCenter ? `${label}, show details` : `${label}, centre the web here`}
			onClick={onActivate}
			onKeyDown={onKeyDown}
			onPointerEnter={() => onHover(id)}
			onPointerLeave={() => onHover(null)}
		>
			<circle r={radius} />
			{showLabel && <text y={isCenter ? 0 : radius + 12}>{label}</text>}
			<title>{label}</title>
		</g>
	)
}
