import { parse } from "csv-parse/browser/esm/sync"
import type { AltarEntry, AltarRow } from "../types/altar"
import { kindBySource } from "./loadCatalog"
import { resolveLink } from "./lookup"
import altarCsv from "../data/altar.csv?raw"

// ----------------------------------------  ROWS  ---------------------------------
const altarRows = parse(altarCsv, { columns: true }) as AltarRow[]

// ----------------------------------------  ENTRIES  ---------------------------------
function altarId(row: AltarRow): string {
    const kind = kindBySource[row.type.trim()] ?? row.type.trim()
    const [base, variety] = row.name.split('/').map((part) => part.trim().replace(/\s+/g, '_'))
    return variety ? `${kind}:${base}_(${variety})` : `${kind}:${base}`
}

function toAltarEntry(row: AltarRow): AltarEntry {
    return {
        id: altarId(row),
        forms: row.forms.split(';').map((form) => form.trim()).filter(Boolean),
        note: row.note.trim(),
    }
}

export const altar: AltarEntry[] = altarRows.map(toAltarEntry)

export const unmatchedAltar = altar.filter((entry) => !resolveLink(entry.id))
