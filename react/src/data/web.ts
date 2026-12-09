// import type { Item } from "../types/items"
// import type { IntentionId } from "../types/intention"

export type WebNode = {
    id: string
    x: number
    y: number
}

export type WebEdge = {
    id: string
    source: string
    target: string
}

export type Web = {
    nodes: WebNode[]
    edges: WebEdge[]
}

// // ----------------------------------------  MEMBERS  ---------------------------------
// function membersOf(webNode: WebNode): (Item | IntentionId)[] {
//     return []
// }

// // ----------------------------------------  BUILD  ---------------------------------
// export function buildWeb(webNodes: WebNode[]): Web {
//     return { nodes: [], edges: [] }
// }
