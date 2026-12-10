import type { IntentionId } from "../types/intention"
import type { Item, Variety } from "../types/items"
import { catalog, intentionGroups, intentionRelations } from "./loadCatalog"
import { intentionName } from "../types/intention"

// ----------------------------------------  ITEM PARTS  ---------------------------------
export function itemIntentions(item: Item): IntentionId[] {
    return unique([...item.intentions, ...(item.varieties ?? []).flatMap((variety) => variety.intentions)])
}

export function itemCoreIntentions(item: Item): IntentionId[] {
    return unique([...item.core_intentions, ...(item.varieties ?? []).flatMap((variety) => variety.core_intentions)])
}

export function itemLinks(item: Item): string[] {
    const entries = [item, ...(item.varieties ?? [])]
    return unique(entries.flatMap((entry) => Object.values(entry.correspondences).flat()))
}

function unique<T>(values: T[]): T[] {
    return [...new Set(values)]
}

function byName(a: Item, b: Item) {
    return a.name.localeCompare(b.name)
}

function groupBy<K>(items: Item[], keysOf: (item: Item) => K[]): Map<K, Item[]> {
    const groups = new Map<K, Item[]>()
    for (const item of items) {
        for (const key of keysOf(item)) {
            const group = groups.get(key)
            if (group) group.push(item)
            else groups.set(key, [item])
        }
    }
    return groups
}

// ----------------------------------------  INDEXES  ---------------------------------
export const byId = new Map(catalog.map((item) => [item.id, item]))

export const byKind = groupBy(catalog, (item) => [item.kind])

export const byIntention = groupBy(catalog, itemIntentions)

export const linkedFrom = buildLinkedFrom()

function buildLinkedFrom(): Map<string, string[]> {
    const incoming = new Map<string, string[]>()
    for (const item of catalog) {
        for (const link of itemLinks(item)) {
            const target = resolveLink(link)?.item.id ?? link
            const sources = incoming.get(target)
            if (!sources) incoming.set(target, [item.id])
            else if (!sources.includes(item.id)) sources.push(item.id)
        }
    }
    return incoming
}

// ----------------------------------------  LINKS  ---------------------------------
export type LinkTarget = { item: Item; variety?: Variety }

export function resolveLink(id: string): LinkTarget | undefined {
    const item = byId.get(id)
    if (item) return { item }

    const match = id.match(/^([^:]+):(.+?)_\((.+)\)$/)
    if (!match) return undefined
    const [, kind, base, varietyName] = match
    const parent = byId.get(`${kind}:${base}`)
    const variety = parent?.varieties?.find((entry) => entry.name === varietyName.replace(/_/g, ' ').trim())
    return parent && variety ? { item: parent, variety } : undefined
}

export function linkName(id: string): string | undefined {
    const target = resolveLink(id)
    if (!target) return undefined
    return target.variety ? `${target.item.name} (${target.variety.name})` : target.item.name
}

// ----------------------------------------  RELATED ITEMS  ---------------------------------
export function related(item: Item): Map<Item['kind'], Item[]> {
    const outgoing = itemLinks(item).flatMap((id) => resolveLink(id)?.item ?? [])
    const incoming = (linkedFrom.get(item.id) ?? []).flatMap((id) => byId.get(id) ?? [])
    const items = unique([...outgoing, ...incoming]).filter((other) => other.id !== item.id)
    const grouped = groupBy(items, (other) => [other.kind])
    for (const group of grouped.values()) group.sort(byName)
    return grouped
}

export function missingLinks(item: Item): string[] {
    return itemLinks(item).filter((id) => !resolveLink(id))
}

// ----------------------------------------  INTENTIONS  ---------------------------------
export const allIntentions = [...byIntention.keys()].sort()

export function expandIntention(intention: IntentionId): IntentionId[] {
    const found = new Set<IntentionId>()
    const visit = (name: IntentionId) => {
        if (found.has(name)) return
        found.add(name)
        for (const member of intentionGroups[name] ?? []) visit(member)
    }
    visit(intention)
    return [...found]
}

export function itemsFor(intention: IntentionId): Item[] {
    const items = expandIntention(intention).flatMap((name) => byIntention.get(name) ?? [])
    return unique(items).sort(byName)
}

export function coreItemsFor(intention: IntentionId): Item[] {
    const names = new Set(expandIntention(intention))
    return itemsFor(intention).filter((item) => itemCoreIntentions(item).some((name) => names.has(name)))
}

export function broaderIntentions(intention: IntentionId): IntentionId[] {
    return Object.entries(intentionGroups)
        .filter(([, members]) => members.includes(intention))
        .map(([group]) => group as IntentionId)
        .sort()
}

export function relatedIntentions(intention: IntentionId): IntentionId[] {
    const peers = Object.values(intentionRelations)
        .filter((members) => members.includes(intention))
        .flat()
    return unique(peers).filter((name) => name !== intention).sort()
}

export function themesFor(intention: IntentionId): string[] {
    return Object.entries(intentionRelations)
        .filter(([, members]) => members.includes(intention))
        .map(([theme]) => theme)
        .sort()
}


// ----------------------------------------  SEARCH  ---------------------------------
export function search(query: string): { items: Item[]; intentions: IntentionId[] } {
    const cursor = query.trim().toLowerCase()
    if (!cursor) return { items: [], intentions: [] }

    const startsWith = (name: string) => (name.toLowerCase().startsWith(cursor) ? 1 : 0)
    const idStartsWith = (id: IntentionId) => startsWith(intentionName(id))


    const items = catalog
        .filter((item) => item.name.toLowerCase().includes(cursor))
        .sort((a, b) => startsWith(b.name) - startsWith(a.name) || byName(a, b))
        .slice(0, 20)

    const intentions = allIntentions
        .filter((name) => intentionName(name).includes(cursor))
        .sort((a, b) => idStartsWith(b) - idStartsWith(a) || a.localeCompare(b))
        .slice(0, 10)

    return { intentions, items }
}