import type { Item } from './items'

// ----------------------------------------  KINDS  ---------------------------------
export type Deity = Item & {
  kind: 'deity'
  culture?: string
}

export type Chakra = Item & {
  kind: 'chakra'
  location?: string
  meaning?: string[]
  signs_of_blockage?: string[]
}

export type Holiday = Item & {
  kind: 'holiday'
  date?: string
}

export type NumberItem = Item & {
  kind: 'number'
  tarot_sequence?: string
  tarot_meaning?: string
}

export type Tarot = Item & {
  kind: 'tarot'
  arcana?: 'major' | 'minor'
}

export type Weekday = Item & {
  kind: 'weekday'
  ruling_planet?: string
  norse_deity?: string
}
