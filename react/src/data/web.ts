import type { IntentionId } from "../types/intention"
import { isIntentionId } from "../types/intention"
import { coreItemsFor, itemCoreIntentions, itemIntentions, itemLinks, itemsFor, byId } from "./lookup"

export type WebNode = {
    id: string | IntentionId
    x: number
    y: number
}

export type WebEdge = {
    id: string
    source: string
    target: string
}

export type Web = {
    hubs: WebNode[]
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
    const seen = new Set<string>(webNodes.map((n) => n.id))

    for (const webNode of webNodes) {
        const childIds = getChildren(webNode, coreOnly)
        for (const childId of childIds) {
            edges.push(buildEdge(webNode.id, childId))
            if (!seen.has(childId)) {
                seen.add(childId)
                nodes.push({ id: childId, x: 0, y: 0 })
            }
        }
    }
    return { hubs: webNodes, nodes: nodes, edges: edges }
}

function buildEdge(source: string, target: string): WebEdge {
    return { id: `${source}->${target}`, source, target }
}
