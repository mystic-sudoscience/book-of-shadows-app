import type { ComponentProps } from 'react'
import type { Item } from '../types/items'
import type { Chakra, Deity, Holiday, NumberItem, Tarot, Weekday } from '../types/kinds'
import type { Plant } from '../types/plants'
import { BaseCard, Facts, Notes } from './base'
import { PlantCard } from './plant'

// ----------------------------------------  ITEM CARD  ---------------------------------
type ItemCardProps = Omit<ComponentProps<typeof BaseCard>, 'details' | 'children'> & {
	onOpenMedicinal?: (plant: Plant) => void
}

export function ItemCard({ item, onOpenMedicinal, ...props }: ItemCardProps) {
	if (item.kind === 'plant') {
		return <PlantCard plant={item as Plant} onOpenMedicinal={onOpenMedicinal} {...props} />
	}
	return <BaseCard item={item} details={<KindDetails item={item} />} {...props} />
}

// ----------------------------------------  KIND DETAILS  ---------------------------------
export function KindDetails({ item }: { item: Item }) {
	switch (item.kind) {
		case 'deity': {
			const deity = item as Deity
			return <Facts rows={[['Culture', deity.culture]]} />
		}
		case 'holiday': {
			const holiday = item as Holiday
			return <Facts rows={[['Date', holiday.date]]} />
		}
		case 'tarot': {
			const tarot = item as Tarot
			return <Facts rows={[['Arcana', tarot.arcana]]} />
		}
		case 'number': {
			const number = item as NumberItem
			return (
				<Facts
					rows={[
						['Tarot sequence', number.tarot_sequence],
						['Tarot meaning', number.tarot_meaning],
					]}
				/>
			)
		}
		case 'weekday': {
			const weekday = item as Weekday
			return (
				<Facts
					rows={[
						['Ruling planet', weekday.ruling_planet],
						['Norse deity', weekday.norse_deity],
					]}
				/>
			)
		}
		case 'chakra': {
			const chakra = item as Chakra
			return (
				<>
					<Facts rows={[['Location', chakra.location], ['Meaning', chakra.meaning?.join(', ')]]} />
					{chakra.signs_of_blockage && chakra.signs_of_blockage.length > 0 && (
						<section>
							<h3>Signs of blockage</h3>
							<Notes notes={chakra.signs_of_blockage} />
						</section>
					)}
				</>
			)
		}
		default:
			return null
	}
}
