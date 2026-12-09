export type IntentionGroups = Record<IntentionId, IntentionId[]>

export type IntentionRelations = Record<string, IntentionId[]>

export type IntentionId = `intention:${string}`

export function intentionId(name: string): IntentionId {
    return `intention:${name.trim()}`
}

export function intentionName(id: IntentionId): string {
    return id.slice('intention:'.length)
}