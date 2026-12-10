import type { IntentionId } from "../types/intention"
import { isIntentionId } from "../types/intention"
import { coreItemsFor, itemCoreIntentions, itemIntentions, itemLinks, itemsFor, byId } from "./lookup"

export type WebNode = {
    id: string | IntentionId
    belongsTo: string[]
    x: number
    y: number
}

export type WebEdge = {
    id: string
    source: string
    target: string
}

export type Web = {
    hubs: string[]
    nodes: WebNode[]
    edges: WebEdge[]
}

// ----------------------------------------  MEMBERS  ---------------------------------
function getChildren(webNode: WebNode, coreOnly: boolean): string[] {

    const children: string[] = []

    if (isIntentionId(webNode.id)) {
        const items = coreOnly ? coreItemsFor(webNode.id) : itemsFor(webNode.id)
        children.push(...items.map((item) => item.id))
    }

    const item = byId.get(webNode.id)
    if (item) {
        children.push(...(coreOnly ? itemCoreIntentions(item) : itemIntentions(item)))
        children.push(...itemLinks(item))
    }

    return children
}

// ----------------------------------------  BUILD  ---------------------------------
export function buildWeb(webNodes: WebNode[], coreOnly = false): Web {
    const nodes: WebNode[] = [...webNodes]
    const edges: WebEdge[] = []
    const seen = new Map<string, WebNode>()

    for (const webNode of webNodes) seen.set(webNode.id, webNode)

    for (const webNode of webNodes) {
        const childIds = getChildren(webNode, coreOnly)
        for (const childId of childIds) {
            edges.push(buildEdge(webNode.id, childId))
            const alreadySeen = seen.get(childId)
            if (!alreadySeen) {
                const newNode: WebNode = { id: childId, belongsTo: [webNode.id], x: 0, y: 0 }
                seen.set(childId, newNode)
                nodes.push(newNode)
            } else if (!alreadySeen.belongsTo.includes(webNode.id)) {
                alreadySeen.belongsTo.push(webNode.id)
            }
        }
    }
    return { hubs: webNodes.map((n) => n.id), nodes: nodes, edges: edges }
}

function buildEdge(source: string, target: string): WebEdge {
    return { id: `${source}->${target}`, source, target }
}
