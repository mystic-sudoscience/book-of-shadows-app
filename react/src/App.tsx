import { useState } from 'react'
import { expandIntention, linkName, resolveLink } from './data/lookup'
import { SidePanel } from './components/base'
import { IntentionCard } from './components/intention'
import { ItemCard } from './components/item'
import { NavBar, type PageId } from './components/nav'
import { SearchBar } from './components/search'
import { MedicinalProperties } from './components/plant'
import type { Item, Variety } from './types/items'
import { intentionName, type IntentionId } from './types/intention'
import type { Plant } from './types/plants'
import { CatalogPage } from './displays/catalog'
import { MonthsPage } from './displays/months'
import { MoonPage } from './displays/moon'
import { TimesPage } from './displays/times'
import { ZodiacPage } from './displays/zodiac'
import './App.css'

// ----------------------------------------  LINK NAMES  ---------------------------------
function resolveItemName(id: string) {
  return linkName(id) ?? id.split(':')[1]?.replace(/_/g, ' ')
}

// ----------------------------------------  PANEL  ---------------------------------
type Panel =
  | { show: 'medicinal'; plant: Plant }
  | { show: 'item'; item: Item; variety?: Variety }
  | { show: 'intention'; intention: IntentionId }

function panelLabel(panel: Panel) {
  switch (panel.show) {
    case 'medicinal':
      return `${panel.plant.name} medicinal properties`
    case 'item':
      return panel.variety ? `${panel.item.name} ${panel.variety.name}` : panel.item.name
    case 'intention':
      return `${intentionName(panel.intention)} intention`
  }
}

function varietyFor(item: Item, intention: IntentionId) {
  const names = new Set(expandIntention(intention))
  if (item.intentions.some((name) => names.has(name))) return undefined
  return item.varieties?.find((variety) => variety.intentions.some((name) => names.has(name)))
}

// ----------------------------------------  PAGE  ---------------------------------
function App() {
  const [page, setPage] = useState<PageId>('catalog')
  const [panels, setPanels] = useState<Panel[]>([])
  const [coreOnly, setCoreOnly] = useState(true)
  const panel = panels.at(-1)

  const open = (next: Panel) => setPanels((stack) => [...stack, next])
  const back = () => setPanels((stack) => stack.slice(0, -1))
  const close = () => setPanels([])

  const openMedicinal = (plant: Plant) => open({ show: 'medicinal', plant })
  const openVariety = (item: Item, variety: Variety) => open({ show: 'item', item, variety })
  const openIntention = (intention: IntentionId) => open({ show: 'intention', intention })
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
      <NavBar current={page} onChange={setPage} />
      <SearchBar onOpen={(item) => open({ show: 'item', item })} onOpenIntention={openIntention} />

      {page === 'catalog' && <CatalogPage {...cardProps} />}
      {page === 'moon' && <MoonPage />}
      {page === 'times' && <TimesPage />}
      {page === 'zodiac' && <ZodiacPage />}
      {page === 'months' && <MonthsPage />}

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
