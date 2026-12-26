import { AdminDataGrid, Column } from "~/components/DataGrid/AdminDataGrid"
import { getPlatformsAdminFn } from "../platformsApi"
import { EntityGridProps, isoDate } from "~/components/DataGrid/EntityDataGrids"

type PlatformRow = Awaited<ReturnType<typeof getPlatformsAdminFn>>[number]

const platformColumns: Column<PlatformRow>[] = [
    { header: "Release date", kind: "num", cell: (p) => p.releaseDate },
    { header: "Added", kind: "num", cell: (p) => isoDate(p.dateAdded) },
    { header: "ID", kind: "num", cell: (p) => p.platformId },
]

export function PlatformsDataGrid(props: EntityGridProps<PlatformRow>) {
    return (
        <AdminDataGrid
            caption="Platforms"
            noun="platforms"
            rows={props.rows}
            getName={p => p.name}
            getImage={p => p.logo}
            columns={platformColumns}
            editHref={(p) => `/admin/platforms/${p.platformId}`}
            hasMore={props.hasMore}
            loadingMore={props.loadingMore}
            onLoadMore={props.onLoadMore}
        />
    )
}
