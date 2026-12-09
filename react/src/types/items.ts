import type { IntentionId } from "./intention"

type OwnableItem = 'plant' | 'crystal' 

type EphemeralItem =  'chakra' | 'color' | 'direction' | 'element'
  | 'imagery' | 'metal' | 'moon' | 'number'
  | 'planet' | 'season' | 'tarot' | 'time'
  | 'weekday' | 'zodiac' | 'holiday' | 'deity'

export type Item = {
    id: string
    kind: OwnableItem | EphemeralItem
    name: string
    type?: string
    description: string
    intentions: IntentionId[]
    core_intentions: IntentionId[]
    correspondences: Partial<Record<OwnableItem | EphemeralItem, string[]>>
    citations: string[]
    also_known_as?: string[]
    notes?: string[]
    varieties?: Variety[]
}

// ----------------------------------------  VARIETIES  ---------------------------------
export type Variety = {
    name: string
    intentions: IntentionId[]
    core_intentions: IntentionId[]
    correspondences: Item['correspondences']
    notes?: string[]
}

export function isOwnableItem(item: Item): item is Item & { kind: OwnableItem } {
return item.kind === 'plant' || item.kind === 'crystal'
}

export function isEphemeralItem(item: Item): item is Item & { kind: EphemeralItem } {
return item.kind !== 'plant' && item.kind !== 'crystal'
}
