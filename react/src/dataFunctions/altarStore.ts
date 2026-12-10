import { altar as csvAltar } from './loadAltar'
import type { AltarEntry } from '../types/altar'
import type { Item, Variety } from '../types/items'
import { kindBySource } from './loadCatalog'

const STORAGE_KEY = 'altar'

// ----------------------------------------  CHECKS  ---------------------------------
export function isOnAltar(altar: AltarEntry[], id: string): boolean {
    
    return altar.some((entry) => entry.id === id)
}

// ----------------------------------------  CHANGES  ---------------------------------
export function addToAltar(altar: AltarEntry[], entry: AltarEntry): AltarEntry[] {
    if (isOnAltar(altar, entry.id)) return altar
    return [...altar, entry]
}

export function removeFromAltar(altar: AltarEntry[], id: string): AltarEntry[] {
    if (!isOnAltar(altar, id)) return altar
    return altar.filter((entry) => entry.id !== id)
}

// ----------------------------------------  SAVING  ---------------------------------
export function loadSavedAltar(): AltarEntry[] {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) return JSON.parse(saved) as AltarEntry[]
    } catch {
        // ignore corrupt or unavailable storage
    }
    return csvAltar
}

export function saveAltar(altar: AltarEntry[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(altar))
    } catch {
        return
    }
}

// ----------------------------------------  HELPER  ---------------------------------
export function newAltarEntry(item: Item, forms: string[] = [], note: string = '', variety?: Variety,): AltarEntry {
    return {
        id: variety ? `${item.id}_(${variety.name.replace(/ /g, '_')})` : item.id,
        forms: forms,
        note: note
    } as AltarEntry
}

// ----------------------------------------  CSV  ---------------------------------
const CSV_HEADER = ['type', 'name', 'forms', 'note']

function csvSource(kind: string): string {
    const sources = Object.keys(kindBySource).filter((source) => kindBySource[source] === kind)
    return sources.find((source) => source.startsWith(kind)) ?? sources[0] ?? kind
}

function csvField(value: string): string {
    return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

function altarRow(entry: AltarEntry): string[] {
    const [, kind = '', base = '', variety] = entry.id.match(/^([^:]+):(.+?)(?:_\((.+)\))?$/) ?? []
    const name = [base, variety].filter(Boolean).map((part) => part!.replace(/_/g, ' ')).join('/')
    return [csvSource(kind), name, entry.forms.join(';'), entry.note]
}

export function altarToCsv(altar: AltarEntry[]): string {
    return [CSV_HEADER, ...altar.map(altarRow)].map((row) => row.map(csvField).join(',')).join('\n') + '\n'
}

export function downloadAltarCsv(altar: AltarEntry[]) {
    const url = URL.createObjectURL(new Blob([altarToCsv(altar)], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'altar.csv'
    link.click()
    URL.revokeObjectURL(url)
}
