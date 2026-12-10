import { useMemo } from 'react'
import { resolveLink, type LinkTarget } from '../dataFunctions/lookup'
import { CORRESPONDENCE_ORDER } from '../components/constants'
import type { AltarEntry } from '../types/altar'
import type { Item } from '../types/items'

// ----------------------------------------  SECTIONS  ---------------------------------
type Owned = { entry: AltarEntry; target: LinkTarget }

const SECTION_TITLES: Partial<Record<Item['kind'], string>> = {
	plant: 'Plants',
	crystal: 'Crystals',
	deity: 'Deities',
	metal: 'Metals',
	imagery: 'Imagery',
}

function ownedLabel({ target }: Owned) {
	return target.variety ? `${target.item.name} ${target.variety.name}` : target.item.name
}

function buildSections(altar: AltarEntry[]) {
	const owned: Owned[] = altar.flatMap((entry) => {
		const target = resolveLink(entry.id)
		return target ? [{ entry, target }] : []
	})
	return CORRESPONDENCE_ORDER.flatMap((kind) => {
		const items = owned.filter(({ target }) => target.item.kind === kind).sort((a, b) => ownedLabel(a).localeCompare(ownedLabel(b)))
		return items.length > 0 ? [{ kind, title: SECTION_TITLES[kind] ?? kind, items }] : []
	})
}

// ----------------------------------------  ALTAR PAGE  ---------------------------------
type AltarPageProps = {
	altar: AltarEntry[]
	onOpen: (target: LinkTarget) => void
	onDownload: () => void
	onReload: () => void
}

export function AltarPage({ altar, onOpen, onDownload, onReload }: AltarPageProps) {
	const sections = useMemo(() => buildSections(altar), [altar])
	const unmatched = useMemo(() => altar.filter((entry) => !resolveLink(entry.id)), [altar])

	return (
		<>
			<div className="altar-actions">
				<button type="button" className="item-button" onClick={onDownload}>
					Download altar.csv
				</button>
				<button type="button" className="item-button" onClick={onReload}>
					Reload from altar.csv
				</button>
			</div>

			{sections.length === 0 && <p className="empty-note">Nothing on your altar yet. Open any plant or crystal and add it.</p>}

			{sections.map((section) => (
				<section key={section.kind}>
					<h2>{`${section.title} (${section.items.length})`}</h2>
					<ul className="altar-grid">
						{section.items.map((owned) => (
							<li key={owned.entry.id}>
								<AltarTile owned={owned} onOpen={onOpen} />
							</li>
						))}
					</ul>
				</section>
			))}

			{unmatched.length > 0 && (
				<section>
					<h2>Not found in the catalog</h2>
					<p className="empty-note">{unmatched.map((entry) => entry.id).join(', ')}</p>
				</section>
			)}
		</>
	)
}

// ----------------------------------------  ALTAR TILE  ---------------------------------
function AltarTile({ owned, onOpen }: { owned: Owned; onOpen: (target: LinkTarget) => void }) {
	const { entry, target } = owned
	const details = [...entry.forms, entry.note].filter(Boolean).join(' · ')

	return (
		<button type="button" className="item-button altar-tile" onClick={() => onOpen(target)}>
			<span className="altar-tile-name">{target.item.name}</span>
			{target.variety && <span className="item-button-kind">{target.variety.name}</span>}
			{details && <span className="altar-tile-details">{details}</span>}
		</button>
	)
}
