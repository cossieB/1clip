/** Pure helpers for turning Steam store data into 1Clip form values */

const APP_URL = /store\.steampowered\.com\/(?:agecheck\/)?app\/(\d+)/i
const MAX_APP_ID = 2_147_483_647

/** Accepts an app id ("1245620") or a store page URL */
export function parseSteamId(input: string) {
    const value = input.trim()
    const digits = /^\d+$/.test(value) ? value : value.match(APP_URL)?.[1]
    const id = Number(digits)
    return Number.isInteger(id) && id > 0 && id <= MAX_APP_ID ? id : null
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

/** "24 Feb, 2022" or "Feb 24, 2022" to "2022-02-24". Anything vaguer ("Q1 2027") is "" */
export function parseSteamDate(input = "") {
    const dayFirst = input.match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]*,? (\d{4})$/)
    const monthFirst = input.match(/^([A-Za-z]{3})[a-z]* (\d{1,2}),? (\d{4})$/)
    const [day, monthName, year] = dayFirst
        ? [dayFirst[1], dayFirst[2], dayFirst[3]]
        : monthFirst ? [monthFirst[2], monthFirst[1], monthFirst[3]] : []
    const month = MONTHS.indexOf(monthName?.toLowerCase() ?? "") + 1
    return month ? `${year}-${String(month).padStart(2, "0")}-${day!.padStart(2, "0")}` : ""
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " ", trade: "", reg: "", copy: "" }

export const cleanName = (name: string) => name
    .replace(/&(#?\w+);/g, (whole, entity) => ENTITIES[entity] ?? whole)
    .replace(/[™®©]/g, "")
    .replace(/\s+/g, " ")
    .trim()

const ALLOWED = new Set(["p", "br", "ul", "ol", "li", "strong", "b", "em", "i", "u", "h3"])

/**
 * The summary is rendered with innerHTML on the public page, so nothing from Steam is trusted:
 * only the tags above survive, all of them without attributes, and every other "<" is escaped.
 */
export function sanitizeSteamHtml(html: string) {
    return html
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<(script|style|iframe|video)\b[\s\S]*?<\/\1\s*>/gi, "")
        .split(/(<\/?[a-zA-Z][^<>]*>)/)
        .map((part, i) => {
            // odd indexes are the captured tags
            if (i % 2 === 0) return part.replace(/</g, "&lt;").replace(/>/g, "&gt;")
            const [, closing, rawName] = part.match(/^<(\/?)([a-zA-Z0-9]+)/)!
            let name = rawName.toLowerCase()
            if (name === "h1" || name === "h2") name = "h3"
            return ALLOWED.has(name) ? `<${closing}${name}>` : ""
        })
        .join("")
        .replace(/<(p|h3|li)>\s*<\/\1>/g, "")
        .replace(/(<br>\s*){3,}/g, "<br><br>")
        .trim()
}

const COMPANY_SUFFIX = /\b(incorporated|inc|llc|ltd|limited|corp|corporation|co|gmbh|sa|ab|plc)\b/g

const companyKey = (name: string) => cleanName(name)
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .replace(COMPANY_SUFFIX, "")
    .replace(/\s+/g, "")

export function matchCompany<T extends { name: string }>(name: string, companies: T[]) {
    const key = companyKey(name)
    return key ? companies.find(c => companyKey(c.name) === key) : undefined
}

const PLATFORM_PATTERNS = {
    windows: /windows|^pc\b|^steam$/i,
    mac: /\bmac/i,
    linux: /linux|steam ?os/i
}

export type SteamPlatform = keyof typeof PLATFORM_PATTERNS

export function matchPlatforms<T extends { name: string, platformId: number }>(
    supported: Partial<Record<SteamPlatform, boolean>>,
    platforms: T[]
) {
    const matched = new Set<number>()
    const unmatched: string[] = []
    for (const key of Object.keys(PLATFORM_PATTERNS) as SteamPlatform[]) {
        if (!supported[key]) continue
        const hits = platforms.filter(p => PLATFORM_PATTERNS[key].test(p.name))
        if (!hits.length) unmatched.push({ windows: "Windows", mac: "macOS", linux: "Linux" }[key])
        hits.forEach(p => matched.add(p.platformId))
    }
    return { platformIds: [...matched], unmatched }
}

const IMAGE_HOSTS = /(^|\.)(steamstatic\.com|akamaihd\.net)$/

/** The image proxy only ever fetches from Steam's CDN */
export function isSteamImageUrl(link: string) {
    try {
        const url = new URL(link)
        return url.protocol === "https:" && IMAGE_HOSTS.test(url.hostname)
    } catch {
        return false
    }
}
