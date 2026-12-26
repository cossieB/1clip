const HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"])

/** The video id if `link` is a YouTube video URL, otherwise null */
export function youtubeId(link: string) {
    let url: URL
    try { url = new URL(link.trim()) } catch { return null }
    if (!HOSTS.has(url.hostname)) return null

    const [first, second] = url.pathname.split("/").filter(Boolean)
    const id = url.hostname === "youtu.be" ? first
        : url.pathname === "/watch" ? url.searchParams.get("v")
            : ["shorts", "live", "embed", "v"].includes(first) ? second
                : null

    return id && /^[\w-]{11}$/.test(id) ? id : null
}
