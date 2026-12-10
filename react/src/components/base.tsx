import { useEffect, useId, type ReactNode } from 'react'
import { isOwnableItem, type Item, type Variety } from '../types/items'
import { intentionName, type IntentionId } from '../types/intention'
import { bibliography } from '../dataFunctions/loadCatalog'
import { CORRESPONDENCE_ORDER } from './constants'

// ----------------------------------------  TYPES  ---------------------------------
type BaseCardProps = {
	item: Item
	resolveItemName?: (id: string) => string | undefined
	onOpenLink?: (id: string) => void
	onOpenIntention?: (intention: IntentionId) => void
	onOpenCorrespondences?: (kind: string, ids: string[]) => void
	onOpenVariety?: (item: Item, variety: Variety) => void
	isOwned?: (item: Item, variety?: Variety) => boolean
	onToggleOwned?: (item: Item, variety?: Variety) => void
	focusVariety?: Variety
	details?: ReactNode
	children?: ReactNode
}

type ItemButtonProps = {
	item: Item
	onOpen: (item: Item) => void
}

// ----------------------------------------  BASE CARD  ---------------------------------
export function BaseCard({
	item,
	resolveItemName,
	onOpenLink,
	onOpenIntention,
	onOpenVariety,
	isOwned,
	onToggleOwned,
	focusVariety,
	details,
	children,
}: BaseCardProps) {
	const canOwn = isOwnableItem(item) && isOwned && onToggleOwned

	return (
		<article className="item-card">
			<header>
				<p className="item-kind">{item.type ? `${item.kind} · ${item.type}` : item.kind}</p>
				<h2>{item.name}</h2>
				{item.also_known_as && item.also_known_as.length > 0 && (
					<p className="also-known-as">{`also known as ${item.also_known_as.join(', ')}`}</p>
				)}
				{canOwn && <OwnedToggle owned={isOwned(item)} onToggle={() => onToggleOwned(item)} />}
			</header>

			{item.description && <p className="item-description">{item.description}</p>}

			{details}

			{focusVariety && (
				<VarietySection
					item={item}
					variety={focusVariety}
					resolveItemName={resolveItemName}
					onOpenLink={onOpenLink}
					onOpenIntention={onOpenIntention}
					owned={canOwn ? isOwned(item, focusVariety) : undefined}
					onToggleOwned={canOwn ? () => onToggleOwned(item, focusVariety) : undefined}
				/>
			)}

			<IntentionsSection entry={item} onOpenIntention={onOpenIntention} />
			<CorrespondencesSection entry={item} resolveItemName={resolveItemName} onOpenLink={onOpenLink} />

			{children}

			<footer className="card-more">
				{item.notes && item.notes.length > 0 && (
					<Collapsible summary={`Notes (${item.notes.length})`}>
						<Notes notes={item.notes} />
					</Collapsible>
				)}

				{item.varieties && item.varieties.length > 0 && (
					<div className="variety-row">
						<span>{varietyLabel(item)}</span>
						<ul className="inline-list">
							{item.varieties.map((variety) => (
								<li key={variety.name}>
									{onOpenVariety ? (
										<button
											type="button"
											className={variety === focusVariety ? 'inline-link is-current' : 'inline-link'}
											aria-current={variety === focusVariety || undefined}
											onClick={() => onOpenVariety(item, variety)}
										>
											{variety.name}
										</button>
									) : (
										variety.name
									)}
								</li>
							))}
						</ul>
					</div>
				)}

				<Citations keys={item.citations} />
			</footer>
		</article>
	)
}

// ----------------------------------------  CARD SECTIONS  ---------------------------------
type Entry = Pick<Item, 'intentions' | 'core_intentions' | 'correspondences'>

export function IntentionsSection({ entry, onOpenIntention }: { entry: Entry; onOpenIntention?: (intention: IntentionId) => void }) {
	if (entry.intentions.length === 0 && entry.core_intentions.length === 0) return null
	const coreIntentions = new Set(entry.core_intentions)
	const otherIntentions = entry.intentions.filter((intention) => !coreIntentions.has(intention))

	return (
		<section className="card-section">
			<h3>Intentions</h3>
			<TagList values={entry.core_intentions} label={intentionName} onOpen={onOpenIntention} />
			{otherIntentions.length > 0 && (
				<Collapsible summary={`More intentions (${otherIntentions.length})`}>
					<InlineList className="other-intentions" values={otherIntentions} label={intentionName} onOpen={onOpenIntention} />
				</Collapsible>
			)}
		</section>
	)
}

type CorrespondencesSectionProps = {
	entry: Entry
	resolveItemName?: (id: string) => string | undefined
	onOpenLink?: (id: string) => void
}

export function CorrespondencesSection({ entry, resolveItemName, onOpenLink }: CorrespondencesSectionProps) {
	const correspondences = orderedCorrespondences(entry.correspondences)
	if (correspondences.length === 0) return null

	return (
		<section className="card-section">
			<h3>Correspondences</h3>
			<dl className="correspondences">
				{correspondences.map(([kind, ids]) => (
					<div key={kind}>
						<dt>{kind}</dt>
						<dd>
							<InlineList values={ids} label={resolveItemName} onOpen={onOpenLink} />
						</dd>
					</div>
				))}
			</dl>
		</section>
	)
}

// ----------------------------------------  CORRESPONDENCE ORDER  ---------------------------------
function orderedCorrespondences(correspondences: Item['correspondences']) {
	return CORRESPONDENCE_ORDER.flatMap((kind) => {
		const ids = correspondences[kind]
		return ids && ids.length > 0 ? [[kind, ids] as const] : []
	})
}

// ----------------------------------------  INLINE LIST  ---------------------------------
type InlineListProps<T extends string> = {
	values: T[]
	label?: (value: T) => string | undefined
	onOpen?: (value: T) => void
	className?: string
}

export function InlineList<T extends string>({ values, label, onOpen, className }: InlineListProps<T>) {
	return (
		<ul className={className ? `inline-list ${className}` : 'inline-list'}>
			{values.map((value) => {
				const text = label?.(value) ?? value
				return (
					<li key={value}>
						{onOpen ? (
							<button type="button" className="inline-link" onClick={() => onOpen(value)}>
								{text}
							</button>
						) : (
							text
						)}
					</li>
				)
			})}
		</ul>
	)
}

// ----------------------------------------  COLLAPSIBLE  ---------------------------------
export function Collapsible({ summary, children }: { summary: string; children: ReactNode }) {
	return (
		<details className="collapsible">
			<summary>{summary}</summary>
			{children}
		</details>
	)
}

// ----------------------------------------  ITEM BUTTON  ---------------------------------
export function ItemButton({ item, onOpen }: ItemButtonProps) {
	return (
		<button type="button" className="item-button" onClick={() => onOpen(item)}>
			<span className="item-button-kind">{item.kind}</span>
			{item.name}
		</button>
	)
}

// ----------------------------------------  TAG LIST  ---------------------------------
type TagListProps<T extends string> = {
	values: T[]
	label?: (value: T) => string | undefined
	onOpen?: (value: T) => void
}

export function TagList<T extends string>({ values, label, onOpen }: TagListProps<T>) {
	return (
		<ul className="tag-list">
			{values.map((value) => {
				const text = label?.(value) ?? value
				return (
					<li key={value}>
						{onOpen ? (
							<button type="button" className="tag" onClick={() => onOpen(value)}>
								{text}
							</button>
						) : (
							<span className="tag">{text}</span>
						)}
					</li>
				)
			})}
		</ul>
	)
}

// ----------------------------------------  CITATIONS  ---------------------------------
function Citations({ keys }: { keys: string[] }) {
	if (keys.length === 0) return null
	return (
		<Collapsible summary={`Sources (${keys.length})`}>
			<ol className="citations">
				{keys.map((key) => (
					<li key={key}>{bibliography[key]?.citation ?? key}</li>
				))}
			</ol>
		</Collapsible>
	)
}

// ----------------------------------------  VARIETIES  ---------------------------------
const VARIETY_LABEL: Partial<Record<Item['kind'], string>> = {
	color: 'Shades',
	moon: 'Months',
}

const VARIETY_SINGULAR: Partial<Record<Item['kind'], string>> = {
	color: 'shade',
	moon: 'month',
}

function varietyLabel(item: Item) {
	return VARIETY_LABEL[item.kind] ?? 'Varieties'
}

type VarietySectionProps = Pick<BaseCardProps, 'resolveItemName' | 'onOpenLink' | 'onOpenIntention'> & {
	item: Item
	variety: Variety
	owned?: boolean
	onToggleOwned?: () => void
}

function VarietySection({ item, variety, resolveItemName, onOpenLink, onOpenIntention, owned, onToggleOwned }: VarietySectionProps) {
	return (
		<section className="variety-focus">
			<p className="item-kind">{VARIETY_SINGULAR[item.kind] ?? 'variety'}</p>
			<h3>{variety.name}</h3>
			{owned !== undefined && onToggleOwned && <OwnedToggle owned={owned} onToggle={onToggleOwned} />}
			<IntentionsSection entry={variety} onOpenIntention={onOpenIntention} />
			<CorrespondencesSection entry={variety} resolveItemName={resolveItemName} onOpenLink={onOpenLink} />
			{variety.notes && variety.notes.length > 0 && (
				<section className="card-section">
					<h3>Notes</h3>
					<Notes notes={variety.notes} />
				</section>
			)}
		</section>
	)
}

// ----------------------------------------  OWNED TOGGLE  ---------------------------------
function OwnedToggle({ owned, onToggle }: { owned: boolean; onToggle: () => void }) {
	return (
		<button type="button" className="owned-toggle" aria-pressed={owned} onClick={onToggle}>
			{owned ? '✓ On my altar' : '+ Add to altar'}
		</button>
	)
}

// ----------------------------------------  NOTES  ---------------------------------
export function Notes({ notes }: { notes?: string[] }) {
	if (!notes || notes.length === 0) return null
	return (
		<ul className="notes">
			{notes.map((note) => (
				<li key={note}>{note}</li>
			))}
		</ul>
	)
}

// ----------------------------------------  FACTS  ---------------------------------
export function Facts({ rows }: { rows: [string, ReactNode | undefined][] }) {
	const filled = rows.filter(([, value]) => value !== undefined && value !== '')
	if (filled.length === 0) return null
	return (
		<dl className="facts">
			{filled.map(([label, value]) => (
				<div key={label}>
					<dt>{label}</dt>
					<dd>{value}</dd>
				</div>
			))}
		</dl>
	)
}

// ----------------------------------------  HOVER TAG  ---------------------------------
type HoverTagProps = {
	label: string
	tone?: 'warning'
	children: ReactNode
}

export function HoverTag({ label, tone, children }: HoverTagProps) {
	const tipId = useId()
	return (
		<span className="hover">
			<button
				type="button"
				className={tone === 'warning' ? 'tag tag-hover tag-warning' : 'tag tag-hover'}
				aria-describedby={tipId}
			>
				{label}
			</button>
			<span role="tooltip" id={tipId} className="hover-tip">
				<strong>{label}</strong>
				{children}
			</span>
		</span>
	)
}

// ----------------------------------------  SIDE PANEL  ---------------------------------
type SidePanelProps = {
	label: string
	onClose: () => void
	onBack?: () => void
	children: ReactNode
}

export function SidePanel({ label, onClose, onBack, children }: SidePanelProps) {
	useEffect(() => {
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') onClose()
		}
		window.addEventListener('keydown', closeOnEscape)
		return () => window.removeEventListener('keydown', closeOnEscape)
	}, [onClose])

	return (
		<aside className="side-panel" role="dialog" aria-label={label}>
			{onBack && (
				<button type="button" className="side-panel-back" onClick={onBack}>
					← Back
				</button>
			)}
			<button type="button" className="side-panel-close" onClick={onClose} aria-label="Close" autoFocus>
				×
			</button>
			{children}
		</aside>
	)
}
