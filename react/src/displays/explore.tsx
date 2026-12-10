import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { buildWeb, type Web } from '../data/web'
import { linkName } from '../data/lookup'
import { intentionName, isIntentionId } from '../types/intention'
import { CORRESPONDENCE_ORDER } from '../components/constants'

// ----------------------------------------  LAYOUT CONSTANTS  ---------------------------------
const CENTER_RADIUS = 48
const NODE_RADIUS = 8
const CENTER_CLEARANCE = 110
const NODE_SPACING = 26
const RING_GAP = 24
const SECTOR_GAP = 0.06
const VIEW_MARGIN = 80
const LABEL_LIMIT = 60
const MIN_VIEW = 150
const MAX_VIEW = 8000

const KIND_ORDER: string[] = ['intention', ...CORRESPONDENCE_ORDER]

type Point = { x: number; y: number }
type View = { x: number; y: number; w: number; h: number }
type Drag = { x: number; y: number; view: View; scale: number; moved: boolean }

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

// ----------------------------------------  KIND FILTER  ---------------------------------
function withoutKinds(web: Web, hidden: Set<string>): Web {
	if (hidden.size === 0) return web
	const hubIds = new Set(web.hubs.map((hub) => hub.id))
	const keep = (id: string) => hubIds.has(id) || !hidden.has(nodeKind(id))
	return {
		hubs: web.hubs,
		nodes: web.nodes.filter((node) => keep(node.id)),
		edges: web.edges.filter((edge) => keep(edge.source) && keep(edge.target)),
	}
}

function kindCounts(web: Web): [string, number][] {
	const hubIds = new Set(web.hubs.map((hub) => hub.id))
	const children = web.nodes.map((node) => node.id).filter((id) => !hubIds.has(id))
	return groupByKind(children).map((ids) => [nodeKind(ids[0]), ids.length])
}

// ----------------------------------------  LAYOUT  ---------------------------------
function layoutSpokes(web: Web): Map<string, Point> {
	const positions = new Map<string, Point>()
	const center = web.hubs[0]
	if (!center) return positions
	positions.set(center.id, { x: 0, y: 0 })

	const children = web.nodes.map((node) => node.id).filter((id) => id !== center.id)
	const groups = groupByKind(children)
	const usable = Math.PI * 2 - SECTOR_GAP * groups.length
	let angle = -Math.PI / 2
	for (const ids of groups) {
		const width = (usable * ids.length) / children.length
		fillSector(ids, angle, angle + width, positions)
		angle += width + SECTOR_GAP
	}
	return positions
}

function groupByKind(ids: string[]): string[][] {
	const sorted = [...ids].sort((a, b) => kindRank(a) - kindRank(b) || nodeLabel(a).localeCompare(nodeLabel(b)))
	const groups = new Map<string, string[]>()
	for (const id of sorted) {
		const kind = nodeKind(id)
		const group = groups.get(kind)
		if (group) group.push(id)
		else groups.set(kind, [id])
	}
	return [...groups.values()]
}

function fillSector(ids: string[], start: number, end: number, positions: Map<string, Point>) {
	let radius = CENTER_CLEARANCE
	let placed = 0
	while (placed < ids.length) {
		const capacity = Math.max(1, Math.floor(((end - start) * radius) / NODE_SPACING))
		const row = ids.slice(placed, placed + capacity)
		const step = (end - start) / row.length
		row.forEach((id, i) => {
			const angle = start + step * (i + 0.5)
			positions.set(id, { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius })
		})
		placed += row.length
		radius += RING_GAP
	}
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
	centerId: string
	coreOnly: boolean
	onToggleCore: (coreOnly: boolean) => void
	hiddenKinds: Set<string>
	onToggleKind: (kind: string) => void
	onRecenter: (id: string) => void
	onOpen: (id: string) => void
}

export function ExplorePage({ centerId, coreOnly, onToggleCore, hiddenKinds, onToggleKind, onRecenter, onOpen }: ExplorePageProps) {
	const fullWeb = useMemo(() => buildWeb([{ id: centerId, x: 0, y: 0 }], coreOnly), [centerId, coreOnly])
	const kinds = useMemo(() => kindCounts(fullWeb), [fullWeb])
	const web = useMemo(() => withoutKinds(fullWeb, hiddenKinds), [fullWeb, hiddenKinds])
	const positions = useMemo(() => layoutSpokes(web), [web])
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

	const children = web.nodes.filter((node) => node.id !== centerId)
	const showLabels = children.length <= LABEL_LIMIT || view.w <= fitted.w / 2

	return (
		<section className="explore-page">
			<header className="explore-header">
				<div>
					<p className="item-kind">{nodeKind(centerId)}</p>
					<h2>{nodeLabel(centerId)}</h2>
					<p className="explore-hint">
						{`${children.length} connections · click a dot to centre on it · click the centre for details · scroll to zoom, drag to pan`}
					</p>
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
						return (
							<line
								key={edge.id}
								className={edge.target === hovered ? 'web-edge is-hovered' : 'web-edge'}
								x1={from.x}
								y1={from.y}
								x2={to.x}
								y2={to.y}
							/>
						)
					})}
				</g>
				<g>
					{children.map((node) => (
						<WebDot
							key={node.id}
							id={node.id}
							point={positions.get(node.id)}
							showLabel={showLabels || hovered === node.id}
							onClick={() => onRecenter(node.id)}
							onHover={setHovered}
						/>
					))}
					<WebDot id={centerId} point={positions.get(centerId)} isCenter showLabel onClick={() => onOpen(centerId)} onHover={setHovered} />
				</g>
			</svg>
		</section>
	)
}

// ----------------------------------------  WEB DOT  ---------------------------------
type WebDotProps = {
	id: string
	point: Point | undefined
	isCenter?: boolean
	showLabel: boolean
	onClick: () => void
	onHover: (id: string | null) => void
}

function WebDot({ id, point, isCenter = false, showLabel, onClick, onHover }: WebDotProps) {
	if (!point) return null
	const label = nodeLabel(id)

	const onKeyDown = (event: KeyboardEvent<SVGGElement>) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault()
			onClick()
		}
	}

	return (
		<g
			className={`web-node kind-${nodeKind(id)}${isCenter ? ' is-center' : ''}`}
			transform={`translate(${point.x} ${point.y})`}
			role="button"
			tabIndex={0}
			aria-label={isCenter ? `${label}, show details` : `${label}, centre the web here`}
			onClick={onClick}
			onKeyDown={onKeyDown}
			onPointerEnter={() => onHover(id)}
			onPointerLeave={() => onHover(null)}
		>
			<circle r={isCenter ? CENTER_RADIUS : NODE_RADIUS} />
			{showLabel && <text y={isCenter ? 0 : NODE_RADIUS + 12}>{label}</text>}
			<title>{label}</title>
		</g>
	)
}
