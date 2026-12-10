import { useEffect, useMemo, useState } from 'react'
import { expandIntention, linkName, resolveLink } from './dataFunctions/lookup'
import { SidePanel } from './components/base'
import { IntentionCard } from './components/intention'
import { ItemCard } from './components/item'
import { NavBar, type PageId } from './components/nav'
import { SearchBar } from './components/search'
import { MedicinalProperties } from './components/plant'
import type { Item, Variety } from './types/items'
import { intentionName, isIntentionId, type IntentionId } from './types/intention'
import type { Plant } from './types/plants'
import { AltarPage } from './displays/altar'
import { altar as csvAltar } from './dataFunctions/loadAltar'
import { addToAltar, downloadAltarCsv, isOnAltar, loadSavedAltar, newAltarEntry, removeFromAltar, saveAltar } from './dataFunctions/altarStore'
import { ExplorePage, MAX_CENTERS } from './displays/explore'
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
  const [page, setPage] = useState<PageId>('altar')
  const [panels, setPanels] = useState<Panel[]>([])
  const [coreOnly, setCoreOnly] = useState(true)
  const [webCenters, setWebCenters] = useState<string[]>(['intention:protection'])
  const [hiddenKinds, setHiddenKinds] = useState<Set<string>>(new Set())
  const [altar, setAltar] = useState(loadSavedAltar)
  const ownedIds = useMemo(() => new Set(altar.map((entry) => entry.id)), [altar])

  useEffect(() => saveAltar(altar), [altar])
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
  const openNode = (id: string) => (isIntentionId(id) ? openIntention(id) : openLink(id))
  const exploring = page === 'explore'
  const addCenter = (id: string) =>
    setWebCenters((centers) => (centers.includes(id) || centers.length >= MAX_CENTERS ? centers : [...centers, id]))
  const removeCenter = (id: string) =>
    setWebCenters((centers) => (centers.length > 1 ? centers.filter((center) => center !== id) : centers))
  const toggleKind = (kind: string) =>
    setHiddenKinds((hidden) => {
      const next = new Set(hidden)
      if (next.has(kind)) next.delete(kind)
      else next.add(kind)
      return next
    })

  const isOwned = (item: Item, variety?: Variety) => ownedIds.has(newAltarEntry(item, [], '', variety).id)
  const toggleOwned = (item: Item, variety?: Variety) => {
    const entry = newAltarEntry(item, [], '', variety)
    setAltar((current) => (isOnAltar(current, entry.id) ? removeFromAltar(current, entry.id) : addToAltar(current, entry)))
  }

  const cardProps = {
    isOwned,
    onToggleOwned: toggleOwned,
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
      <SearchBar
        onOpen={(item) => (exploring ? addCenter(item.id) : open({ show: 'item', item }))}
        onOpenIntention={(intention) => (exploring ? addCenter(intention) : openIntention(intention))}
      />

      {page === 'altar' && (
        <AltarPage
          altar={altar}
          onOpen={(target) => open({ show: 'item', item: target.item, variety: target.variety })}
          onDownload={() => downloadAltarCsv(altar)}
          onReload={() => setAltar(csvAltar)}
        />
      )}
      {exploring && (
        <ExplorePage
          key={webCenters.join('|')}
          centerIds={webCenters}
          coreOnly={coreOnly}
          onToggleCore={setCoreOnly}
          hiddenKinds={hiddenKinds}
          onToggleKind={toggleKind}
          onRecenter={(id) => setWebCenters([id])}
          onAddCenter={addCenter}
          onRemoveCenter={removeCenter}
          onOpen={openNode}
        />
      )}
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
