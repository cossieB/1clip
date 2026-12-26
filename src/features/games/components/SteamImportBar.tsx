import { createSignal, For, Show } from "solid-js"
import { getSteamImageFn, getSteamImportFn, type SteamImport } from "../steamApi"
import { parseSteamId } from "../utils/steam"
import styles from "./SteamImportBar.module.css"

export type SteamArtwork = {
    cover?: File
    banner?: File
    screenshots: File[]
}

type Props = {
    steamId: number | null
    onSteamId: (id: number | null) => void
    /** Editing an existing game: artwork is only replaced when asked for */
    editing: boolean
    /** How many screenshots the form still has room for */
    screenshotSlots: () => number
    onImport: (data: SteamImport, artwork: SteamArtwork) => void
}

const SCREENSHOTS = 6

async function download(url: string, name: string) {
    const { base64, contentType } = await getSteamImageFn(url)
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
    return new File([bytes], `${name}.${contentType.split("/")[1]}`, { type: contentType })
}

/** First candidate that exists */
async function firstAvailable(urls: string[], name: string) {
    for (const url of urls) {
        try { return await download(url, name) } catch { /* try the next one */ }
    }
}

export function SteamImportBar(props: Props) {
    const [input, setInput] = createSignal(() => props.steamId ? String(props.steamId) : "")
    const [status, setStatus] = createSignal("")
    const [error, setError] = createSignal("")
    const [notes, setNotes] = createSignal<{ text: string, href?: string }[]>([])
    const [replaceArt, setReplaceArt] = createSignal(false)

    async function run(e: SubmitEvent) {
        e.preventDefault()
        if (status()) return
        const id = parseSteamId(input())
        if (!id) return setError("Enter a Steam app ID or a store page link.")

        const wantsArt = !props.editing || replaceArt()
        const slots = wantsArt ? Math.min(SCREENSHOTS, props.screenshotSlots()) : 0
        setError("")
        setNotes([])
        setStatus("Reading the Steam store page…")
        try {
            const data = await getSteamImportFn(id)

            const artwork: SteamArtwork = { screenshots: [] }
            if (wantsArt) {
                setStatus("Downloading artwork…")
                const [cover, banner, ...shots] = await Promise.all([
                    firstAvailable(data.coverUrls, `steam-${id}-cover`),
                    firstAvailable(data.bannerUrls, `steam-${id}-banner`),
                    ...data.screenshotUrls.slice(0, slots).map((url, i) => firstAvailable([url], `steam-${id}-screenshot-${i + 1}`))
                ])
                artwork.cover = cover
                artwork.banner = banner
                artwork.screenshots = shots.filter(f => f !== undefined)
            }

            props.onImport(data, artwork)

            const found: { text: string, href?: string }[] = []
            if (data.existingGame && !props.editing)
                found.push({ text: `"${data.existingGame.title}" already uses this Steam ID. Edit it instead`, href: `/admin/games/${data.existingGame.gameId}` })
            for (const [role, company] of [["Developer", data.developer], ["Publisher", data.publisher]] as const) {
                if (company.match) continue
                found.push(company.steamName
                    ? { text: `${role} "${company.steamName}" isn't in 1Clip yet. Add it, then search for it below`, href: `/admin/companies/add?name=${encodeURIComponent(company.steamName)}` }
                    : { text: `Steam lists no ${role.toLowerCase()}` })
            }
            if (data.unmatched.length) found.push({ text: `No matching platform for ${data.unmatched.join(", ")}`, href: "/admin/platforms/add" })
            if (!data.releaseDate) found.push({ text: "Steam has no exact release date" })
            if (wantsArt && !artwork.cover) found.push({ text: "No cover art could be downloaded" })
            if (wantsArt && !artwork.banner) found.push({ text: "No banner art could be downloaded" })
            found.push({ text: "Add the YouTube trailer yourself" })
            setNotes(found)
        }
        catch (error) {
            setError(error instanceof Error && error.message ? error.message : "Couldn't import from Steam. Try again.")
        }
        finally {
            setStatus("")
        }
    }

    return (
        <form class={styles.bar} onSubmit={run} autocomplete="off">
            <label for="steam-id">Steam ID</label>
            <div class={styles.row}>
                <input
                    id="steam-id"
                    value={input()}
                    placeholder="1245620 or a store page link"
                    aria-describedby="steam-status"
                    onInput={e => {
                        const value = e.currentTarget.value
                        setInput(value)
                        setError("")
                        // saved with the game even without pressing the import button
                        props.onSteamId(parseSteamId(value))
                    }}
                />
                <button type="submit" class="secondary" disabled={!!status()}>
                    {status() ? "Importing…" : "Fill from Steam"}
                </button>
            </div>

            <Show when={props.editing}>
                <label class={styles.check}>
                    <input type="checkbox" checked={replaceArt()} onChange={e => setReplaceArt(e.currentTarget.checked)} />
                    Also replace the cover and banner, and add screenshots
                </label>
            </Show>

            <p id="steam-status" class={[styles.status, { [styles.error]: !!error() }]} role="status">
                {error() || status() || "Fills in the title, summary, date, companies, platforms, genres and artwork. Nothing is saved until you save the game."}
            </p>

            <Show when={notes().length}>
                <ul class={styles.notes}>
                    <For each={notes()}>
                        {note => (
                            <li>
                                <Show when={note.href} fallback={note.text}>
                                    {/* a new tab, so the half-filled form isn't lost */}
                                    <a href={note.href} target="_blank">{note.text}</a>
                                </Show>
                            </li>
                        )}
                    </For>
                </ul>
            </Show>
        </form>
    )
}
