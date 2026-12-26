import { createMemo, createSignal } from "solid-js"
import { AdminListPage } from "~/components/Admin/AdminListPage"
import { AwaitedReturn } from "~/lib/utilityTypes"
import { GamesDataGrid } from "../components/GamesDataGrid"
import { getGamesAdminFn } from "../gamesApi"

const LIMIT = 1000

export function AdminGamesRoute() {
    const [cursor, setCursor] = createSignal<number>()
    const [hasMore, setHasMore] = createSignal(true)
    const games = createMemo(async (prev: AwaitedReturn<typeof getGamesAdminFn> = []) => {
        const next = await getGamesAdminFn({ cursor: cursor(), limit: LIMIT });
        if (next.length < LIMIT) setHasMore(false);
        return [...prev, ...next]
    })

    return (
        <AdminListPage title="Games" addHref="/admin/games/add" addLabel="Add game">
            <GamesDataGrid
                rows={games()}
                hasMore={hasMore()}
                onLoadMore={() => setCursor(games().at(-1)?.gameId)}
            />
        </AdminListPage>
    )
}
