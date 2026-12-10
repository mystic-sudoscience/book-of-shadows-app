import type { ComponentProps } from 'react'
import { compounds, herbalActions, herbalEnergetics } from '../dataFunctions/loadCatalog'
import type { Constituent, Energetics, Plant } from '../types/plants'
import { BaseCard, Collapsible, Facts, HoverTag, Notes, TagList } from './base'

// ----------------------------------------  PLANT CARD  ---------------------------------
type PlantCardProps = Omit<ComponentProps<typeof BaseCard>, 'item' | 'children' | 'details'> & {
	plant: Plant
	onOpenMedicinal?: (plant: Plant) => void
}

export function PlantCard({ plant, onOpenMedicinal, ...itemCardProps }: PlantCardProps) {
	return (
		<BaseCard
			item={plant}
			{...itemCardProps}
			details={
				<>
					{plant.botanical_name && <p className="botanical-name">{plant.botanical_name}</p>}
					<Facts rows={[['Parts used', plant.parts_used?.join(', ')]]} />
				</>
			}
		>
			<Toxicity plant={plant} />

			{hasMedicinal(plant) && onOpenMedicinal && (
				<button type="button" className="medicinal-link" onClick={() => onOpenMedicinal(plant)}>
					Medicinal properties
				</button>
			)}
		</BaseCard>
	)
}

function hasMedicinal(plant: Plant) {
	return plant.medicinal_properties !== undefined
}

// ----------------------------------------  MEDICINAL PROPERTIES  ---------------------------------
export function MedicinalProperties({ plant }: { plant: Plant }) {
	const medicinal = plant.medicinal_properties ?? {}
	const energetics = medicinal.energetics ?? {}

	return (
		<article className="item-card medicinal">
			<header>
				<p>medicinal properties</p>
				<h2>{plant.name}</h2>
				{medicinal.restriction && <p className="restriction">{medicinal.restriction}</p>}
			</header>

			<TagSection title="Parts used" values={medicinal.partsUsed} />
			{medicinal.actions && medicinal.actions.length > 0 && (
				<section>
					<h3>Actions</h3>
					<ul className="tag-list">
						{medicinal.actions.map((action) => (
							<li key={action}>
								<GuideTag label={action} descriptions={herbalActions[action]} />
							</li>
						))}
					</ul>
				</section>
			)}

			<EnergeticsSection energetics={energetics} />

			<TagSection title="Uses" values={medicinal.uses} />
			<TagSection title="Preparations" values={medicinal.preparation} />
			{medicinal.constituents && medicinal.constituents.length > 0 && (
				<section>
					<h3>Key constituents</h3>
					<ul className="tag-list">
						{medicinal.constituents.map((name) => (
							<li key={name}>
								<ConstituentTag name={name} plant={plant} />
							</li>
						))}
					</ul>
				</section>
			)}

			<NoteSection title="Dosage" notes={medicinal.dosage} />
			<NoteSection title="Safety" notes={medicinal.safety} />
			<NoteSection title="Interactions" notes={medicinal.interactions} />
			<NoteSection title="Contraindications" notes={medicinal.contraindications} />
		</article>
	)
}

// ----------------------------------------  TOXICITY  ---------------------------------
function Toxicity({ plant }: { plant: Plant }) {
	const toxicTo = toxicAnimals(plant)
	const notes = plant.toxicity?.notes ?? []
	if (toxicTo.length === 0 && notes.length === 0) return null

	return (
		<section className="card-section toxicity">
			<h3>Toxicity</h3>
			{toxicTo.length > 0 && <p className="toxic-to">{`Toxic to ${toxicTo.join(', ')}`}</p>}
			{notes.length > 0 && (
				<Collapsible summary={`Details (${notes.length})`}>
					<Notes notes={notes} />
				</Collapsible>
			)}
		</section>
	)
}

const ANIMALS = ['humans', 'dogs', 'cats', 'horses', 'livestock', 'birds'] as const

function toxicAnimals(plant: Plant) {
	return ANIMALS.filter((animal) => plant.toxicity?.[animal] === true)
}

// ----------------------------------------  ACTIONS & ENERGETICS  ---------------------------------
const ENERGETICS = ['temperature', 'moisture', 'tone', 'taste'] as const

function EnergeticsSection({ energetics }: { energetics: Energetics }) {
	const filled = ENERGETICS.filter((key) => energetics[key] && energetics[key].length > 0)
	if (filled.length === 0) return null
	return (
		<section>
			<h3>Energetics</h3>
			<dl className="energetics">
				{filled.map((key) => (
					<div key={key}>
						<dt>{key}</dt>
						<dd>
							{energetics[key]!.map((value) => (
								<GuideTag
									key={value}
									label={value}
									descriptions={(herbalEnergetics[key] as Record<string, string[] | undefined>)[value]}
								/>
							))}
						</dd>
					</div>
				))}
			</dl>
		</section>
	)
}

function GuideTag({ label, descriptions }: { label: string; descriptions?: string[] }) {
	if (!descriptions || descriptions.length === 0) return <span className="tag">{label}</span>
	return (
		<HoverTag label={label}>
			<Notes notes={descriptions} />
		</HoverTag>
	)
}

// ----------------------------------------  CONSTITUENTS  ---------------------------------
function ConstituentTag({ name, plant }: { name: string; plant: Plant }) {
	const compound = compounds[name]
	if (!compound) return <span className="tag">{name}</span>

	const insignificantHere = compound['not significant in']?.includes(plant.name) ?? false
	const warn = compound['plant warning'] !== false && !insignificantHere
	const compoundOnly = new Set(compound['compound only'] ?? [])
	const affected = ANIMALS.filter((animal) => compound[animal] && compound[animal].length > 0)

	return (
		<HoverTag label={name} tone={warn ? 'warning' : undefined}>
			{insignificantHere && <em>Not present in a meaningful amount in {plant.name}</em>}

			{affected.length > 0 && (
				<dl>
					{affected.map((animal) => (
						<div key={animal}>
							<dt>{animal}</dt>
							<dd>
								{compound[animal]!
									.map((effect) => (compoundOnly.has(effect) ? `${effect}*` : effect))
									.join(', ')}
							</dd>
						</div>
					))}
				</dl>
			)}
			{compoundOnly.size > 0 && <small>* isolated compound only, not the whole plant</small>}

			{compound.notes && <Notes notes={compound.notes} />}
			<CompoundSources compound={compound} />
		</HoverTag>
	)
}

function CompoundSources({ compound }: { compound: Constituent }) {
	if (!compound.sources || compound.sources.length === 0) return null
	return (
		<span className="compound-sources">
			{compound.sources.map((url) => (
				<a key={url} href={url} target="_blank" rel="noreferrer">
					{new URL(url).hostname.replace('www.', '')}
				</a>
			))}
		</span>
	)
}

// ----------------------------------------  SECTIONS  ---------------------------------
function TagSection({ title, values }: { title: string; values?: string[] }) {
	if (!values || values.length === 0) return null
	return (
		<section>
			<h3>{title}</h3>
			<TagList values={values} />
		</section>
	)
}

function NoteSection({ title, notes }: { title: string; notes?: string[] }) {
	if (!notes || notes.length === 0) return null
	return (
		<section>
			<h3>{title}</h3>
			<Notes notes={notes} />
		</section>
	)
}
