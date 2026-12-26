import { AdminDataGrid, type Column } from "~/components/DataGrid/AdminDataGrid"
import { EntityGridProps } from "~/components/DataGrid/EntityDataGrids"
import { getGamesAdminFn } from "../gamesApi"

export type GameRow = Awaited<ReturnType<typeof getGamesAdminFn>>[number]

const gameColumns: Column<GameRow>[] = [
    { header: "Release date", kind: "num", cell: (g) => g.releaseDate },
    { header: "Steam ID", kind: "num", cell: (g) => g.steamId ?? "None" },
    { header: "ID", kind: "num", cell: (g) => g.gameId },
]

export function GamesDataGrid(props: EntityGridProps<GameRow>) {
    return (
        <AdminDataGrid
            caption="Games"
            noun="games"
            rows={props.rows}
            getName={g => g.title}
            getImage={g => g.cover}
            columns={gameColumns}
            editHref={g => `/admin/games/${g.gameId}`}
            hasMore={props.hasMore}
            loadingMore={props.loadingMore}
            onLoadMore={props.onLoadMore}
        />
    )
}
