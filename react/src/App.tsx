import { useState } from 'react'
import { catalog } from './data/loadCatalog'
import { expandIntention, linkName, resolveLink } from './data/lookup'
import { SidePanel } from './components/base'
import { IntentionCard } from './components/intention'
import { ItemCard } from './components/item'
import { MedicinalProperties } from './components/plant'
import type { Item, Variety } from './types/items'
import type { Plant } from './types/plants'
import './App.css'

// ----------------------------------------  SAMPLE ITEMS  ---------------------------------
const SAMPLE_SIZE = 10

const plants = catalog.filter((item) => item.kind === 'plant').slice(0, SAMPLE_SIZE)
const crystals = catalog.filter((item) => item.kind === 'crystal').slice(0, SAMPLE_SIZE)
const deities = catalog.filter((item) => item.kind === 'deity').slice(0, SAMPLE_SIZE)

function resolveItemName(id: string) {
  return linkName(id) ?? id.split(':')[1]?.replace(/_/g, ' ')
}

// ----------------------------------------  PANEL  ---------------------------------
type Panel =
  | { show: 'medicinal'; plant: Plant }
  | { show: 'item'; item: Item; variety?: Variety }
  | { show: 'intention'; intention: string }

function panelLabel(panel: Panel) {
  switch (panel.show) {
    case 'medicinal':
      return `${panel.plant.name} medicinal properties`
    case 'item':
      return panel.variety ? `${panel.item.name} ${panel.variety.name}` : panel.item.name
    case 'intention':
      return `${panel.intention} intention`
  }
}

function varietyFor(item: Item, intention: string) {
  const names = new Set(expandIntention(intention))
  if (item.intentions.some((name) => names.has(name))) return undefined
  return item.varieties?.find((variety) => variety.intentions.some((name) => names.has(name)))
}

// ----------------------------------------  PAGE  ---------------------------------
function App() {
  const [panels, setPanels] = useState<Panel[]>([])
  const [coreOnly, setCoreOnly] = useState(true)
  const panel = panels.at(-1)

  const open = (next: Panel) => setPanels((stack) => [...stack, next])
  const back = () => setPanels((stack) => stack.slice(0, -1))
  const close = () => setPanels([])

  const openMedicinal = (plant: Plant) => open({ show: 'medicinal', plant })
  const openVariety = (item: Item, variety: Variety) => open({ show: 'item', item, variety })
  const openIntention = (intention: string) => open({ show: 'intention', intention })
  const openLink = (id: string) => {
    const target = resolveLink(id)
    if (target) open({ show: 'item', item: target.item, variety: target.variety })
  }

  const cardProps = {
    resolveItemName,
    onOpenMedicinal: openMedicinal,
    onOpenVariety: openVariety,
    onOpenIntention: openIntention,
    onOpenLink: openLink,
  }

  return (
    <main>
      <h1>Book of Shadows</h1>

      <section>
        <h2>Plants</h2>
        <div className="card-grid">
          {plants.map((item) => (
            <ItemCard key={item.id} item={item} {...cardProps} />
          ))}
        </div>
      </section>

      <section>
        <h2>Crystals</h2>
        <div className="card-grid">
          {crystals.map((item) => (
            <ItemCard key={item.id} item={item} {...cardProps} />
          ))}
        </div>
      </section>

      <section>
        <h2>Deities</h2>
        <div className="card-grid">
          {deities.map((item) => (
            <ItemCard key={item.id} item={item} {...cardProps} />
          ))}
        </div>
      </section>

      {panel && (
        <SidePanel label={panelLabel(panel)} onClose={close} onBack={panels.length > 1 ? back : undefined}>
          {panel.show === 'medicinal' && <MedicinalProperties plant={panel.plant} />}
          {panel.show === 'item' && (
            <ItemCard key={`${panel.item.id}-${panel.variety?.name}`} item={panel.item} focusVariety={panel.variety} {...cardProps} />
          )}
          {panel.show === 'intention' && (
            <IntentionCard
              intention={panel.intention}
              onOpenIntention={openIntention}
              coreOnly={coreOnly}
              onToggleCore={setCoreOnly}
              onOpenItem={(item) => open({ show: 'item', item, variety: varietyFor(item, panel.intention) })}
            />
          )}
        </SidePanel>
      )}
    </main>
  )
}

export default App
