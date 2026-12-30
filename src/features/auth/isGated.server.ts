import "server-only"
import { getRequestEvent, respond } from "@solidjs/web"
import { auth } from "./authConfig"
import { isPublicRead } from "./publicRead"

/** Call before touching the database. Without a verified email, the query never runs. */
export async function isGated(args: object | undefined, publicFilters?: string[]) {
    if (isPublicRead(args, publicFilters)) return false
    const userSession = await auth.api.getSession({ headers: getRequestEvent()!.request.headers })
    return !userSession?.user.emailVerified
}

/** An empty page. Never cached, so it can't be replayed to someone who has since verified. */
export const gatedPage = () => respond([], { headers: { "Cache-Control": "no-store" } })
