import type { Item } from '../types/items'
import { intentionName, type IntentionId } from '../types/intention'
import { intentionGroups } from '../data/loadCatalog'
import { broaderIntentions, byId, expandIntention, itemsFor, relatedIntentions } from '../data/lookup'
import { InlineList, TagList } from './base'
import { CORRESPONDENCE_ORDER } from './constants'

// ----------------------------------------  INTENTION CARD  ---------------------------------
type IntentionCardProps = {
	intention: IntentionId
	onOpenItem: (item: Item) => void
	onOpenIntention: (intention: IntentionId) => void
	coreOnly: boolean
	onToggleCore: (coreOnly: boolean) => void
}

export function IntentionCard({ intention, onOpenItem, onOpenIntention, coreOnly, onToggleCore }: IntentionCardProps) {
	const allItems = itemsFor(intention)
	const names = new Set(expandIntention(intention))
	const coreItems = allItems.filter((item) => isCoreFor(item, names))
	const items = coreOnly ? coreItems : allItems
	const members = [...(intentionGroups[intention] ?? [])].sort()

	const connections: [string, IntentionId[]][] = [
		['Includes', members],
		['Part of', broaderIntentions(intention)],
		['Related', relatedIntentions(intention)],
	]
	const filled = connections.filter(([, values]) => values.length > 0)

	return (
		<article className="item-card">
			<header>
				<p className="item-kind">{members.length > 0 ? 'intention · group' : 'intention'}</p>
				<h2>{intentionName(intention)}</h2>
			</header>

			{filled.length > 0 && (
				<section className="card-section">
					<h3>Intentions</h3>
					<dl className="correspondences">
						{filled.map(([label, values]) => (
							<div key={label}>
								<dt>{label}</dt>
								<dd>
									<TagList values={values} label={intentionName} onOpen={onOpenIntention} />
								</dd>
							</div>
						))}
					</dl>
				</section>
			)}

			<section className="card-section">
				<div className="section-header">
					<h3>Items</h3>
					<div className="toggle" role="group" aria-label="Which items to show">
						<button type="button" aria-pressed={coreOnly} onClick={() => onToggleCore(true)}>
							{`Core (${coreItems.length})`}
						</button>
						<button type="button" aria-pressed={!coreOnly} onClick={() => onToggleCore(false)}>
							{`All (${allItems.length})`}
						</button>
					</div>
				</div>
				{items.length === 0 ? (
					<p className="empty-note">No items have this as a core intention.</p>
				) : (
					<dl className="correspondences">
						{byKind(items).map(([kind, group]) => (
							<div key={kind}>
								<dt>{kind}</dt>
								<dd>
									<InlineList
										values={group.map((item) => item.id)}
										label={(id) => byId.get(id)?.name}
										onOpen={(id) => {
											const item = byId.get(id)
											if (item) onOpenItem(item)
										}}
									/>
								</dd>
							</div>
						))}
					</dl>
				)}
			</section>
		</article>
	)
}

// ----------------------------------------  CORE FILTER  ---------------------------------
function isCoreFor(item: Item, names: Set<IntentionId>) {
	const core = [...item.core_intentions, ...(item.varieties ?? []).flatMap((variety) => variety.core_intentions)]
	return core.some((name) => names.has(name))
}

// ----------------------------------------  GROUPING  ---------------------------------
function byKind(items: Item[]) {
	return CORRESPONDENCE_ORDER.flatMap((kind) => {
		const group = items.filter((item) => item.kind === kind)
		return group.length > 0 ? [[kind, group] as const] : []
	})
}
