import type { ComponentProps } from 'react'
import { catalog } from '../data/loadCatalog'
import { ItemCard } from '../components/item'

// ----------------------------------------  SAMPLE ITEMS  ---------------------------------
const SAMPLE_SIZE = 10

const plants = catalog.filter((item) => item.kind === 'plant').slice(0, SAMPLE_SIZE)
const crystals = catalog.filter((item) => item.kind === 'crystal').slice(0, SAMPLE_SIZE)
const deities = catalog.filter((item) => item.kind === 'deity').slice(0, SAMPLE_SIZE)

const SECTIONS = [
	{ title: 'Plants', items: plants },
	{ title: 'Crystals', items: crystals },
	{ title: 'Deities', items: deities },
]

// ----------------------------------------  CATALOG PAGE  ---------------------------------
type CardProps = Omit<ComponentProps<typeof ItemCard>, 'item'>

export function CatalogPage(cardProps: CardProps) {
	return (
		<>
			{SECTIONS.map((section) => (
				<section key={section.title}>
					<h2>{section.title}</h2>
					<div className="card-grid">
						{section.items.map((item) => (
							<ItemCard key={item.id} item={item} {...cardProps} />
						))}
					</div>
				</section>
			))}
		</>
	)
}
