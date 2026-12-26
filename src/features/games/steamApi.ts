import { GET } from "@solidjs/web/server-functions";
import { respond } from "@solidjs/web";
import z from "zod";
import { db } from "~/drizzle/db";
import { zodSafeParse } from "~/utils/zodSafeParse";
import { ensureAdmin } from "../auth/authApi";
import { cleanName, isSteamImageUrl, matchCompany, matchPlatforms, parseSteamDate, sanitizeSteamHtml } from "./utils/steam";

const AppIdSchema = z.int().positive().max(2_147_483_647)
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const STORE_ASSETS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps"

const fail = (message: string, status: number) => respond(new Error(message), { status })

type SteamAppData = {
    type: string
    name: string
    about_the_game?: string
    short_description?: string
    release_date?: { date?: string }
    developers?: string[]
    publishers?: string[]
    genres?: { description: string }[]
    platforms?: { windows?: boolean, mac?: boolean, linux?: boolean }
    header_image?: string
    background_raw?: string
    screenshots?: { path_full: string }[]
}

/** Everything the game form can take from Steam. The trailer is deliberately not part of it */
export const getSteamImportFn = GET(async (id: number) => {
    'use server'
    await ensureAdmin()
    const appId = zodSafeParse(AppIdSchema, id)

    // a fixed country and language keep the date format and text predictable
    const params = new URLSearchParams({ appids: String(appId), cc: "us", l: "english" })
    const res = await fetch(`https://store.steampowered.com/api/appdetails?${params}`)
    if (!res.ok) throw fail(res.status === 429 ? "Steam is rate limiting us. Wait a few minutes and try again." : "Steam request failed. Try again.", 502)

    const entry = (await res.json())?.[appId]
    const data: SteamAppData | undefined = entry?.data
    if (!entry?.success || !data) throw fail(`Steam has no store page for app ${appId}.`, 404)
    if (data.type !== "game") throw fail(`App ${appId} is a ${data.type}, not a game.`, 422)

    const [companies, platforms, existing] = await Promise.all([
        db.query.companies.findMany({ columns: { companyId: true, name: true } }),
        db.query.platforms.findMany({ columns: { platformId: true, name: true } }),
        db.query.games.findFirst({ columns: { gameId: true, title: true }, where: { steamId: appId } })
    ])

    const company = (names: string[] = []) => {
        for (const name of names) {
            const match = matchCompany(name, companies)
            if (match) return { steamName: cleanName(name), match }
        }
        return { steamName: names[0] ? cleanName(names[0]) : "", match: undefined }
    }

    const assets = `${STORE_ASSETS}/${appId}`
    const screenshots = data.screenshots?.map(s => s.path_full) ?? []
    const present = (...urls: (string | undefined)[]) => urls.filter((url): url is string => !!url)

    return respond({
        steamId: appId,
        title: cleanName(data.name),
        summary: sanitizeSteamHtml(data.about_the_game || data.short_description || ""),
        releaseDate: parseSteamDate(data.release_date?.date),
        developer: company(data.developers),
        publisher: company(data.publishers),
        genres: [...new Set(data.genres?.map(g => cleanName(g.description).toLowerCase()) ?? [])],
        ...matchPlatforms(data.platforms ?? {}, platforms),
        // best candidate first; newer games don't have the predictable library_* files
        coverUrls: present(`${assets}/library_600x900_2x.jpg`, `${assets}/library_600x900.jpg`, data.header_image),
        bannerUrls: present(`${assets}/library_hero.jpg`, data.background_raw, screenshots[0], data.header_image),
        screenshotUrls: screenshots,
        existingGame: existing ?? null
    }, {
        headers: { "Cache-Control": "no-store" }
    })
})

export type SteamImport = Awaited<ReturnType<typeof getSteamImportFn>>

/** The browser can't read Steam's CDN (CORS and our CSP), so images come through here */
export async function getSteamImageFn(link: string) {
    'use server'
    await ensureAdmin()
    const url = zodSafeParse(z.url().refine(isSteamImageUrl, "Not a Steam image"), link)

    const res = await fetch(url, { redirect: "error" })
    const contentType = res.headers.get("content-type")?.split(";")[0] ?? ""
    if (!res.ok || !contentType.startsWith("image/")) throw fail("Image not available", 404)
    if (Number(res.headers.get("content-length")) > MAX_IMAGE_BYTES) throw fail("Image is too large", 413)

    const bytes = await res.arrayBuffer()
    if (bytes.byteLength > MAX_IMAGE_BYTES) throw fail("Image is too large", 413)

    return { contentType, base64: Buffer.from(bytes).toString("base64") }
}
