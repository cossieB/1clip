export const PAGE_SIZE = 20

/**
 * True when a list read is one anonymous visitors may make: the first page,
 * with at most one filter, and only a filter that a public page needs
 * (e.g. developerId for the company page).
 */
export function isPublicRead(args: object = {}, publicFilters: string[] = []) {
    const { limit, cursor, ...filters } = args as Record<string, unknown>
    if (cursor !== undefined) return false
    if (typeof limit === "number" && limit > 50) return false // 50 is the games schema default
    const active = Object.entries(filters)
        .filter(([, value]) => value !== undefined && value !== false && value !== "")
    return active.length <= 1 && active.every(([key]) => publicFilters.includes(key))
}
