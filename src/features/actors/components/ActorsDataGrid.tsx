import { AdminDataGrid, Column } from "~/components/DataGrid/AdminDataGrid";
import { EntityGridProps, isoDate } from "~/components/DataGrid/EntityDataGrids";
import { getActorsAdminFn } from "../actorsApi";

type ActorRow = Awaited<ReturnType<typeof getActorsAdminFn>>[number]

const actorColumns: Column<ActorRow>[] = [
    { header: "Added", kind: "num", cell: (a) => isoDate(a.dateAdded) },
    { header: "ID", kind: "num", cell: (a) => a.actorId },
]

export function ActorsDataGrid(props: EntityGridProps<ActorRow>) {
    return (
        <AdminDataGrid
            caption="Actors"
            noun="actors"
            rows={props.rows}
            getName={a => a.name}
            getImage={a => a.photo}
            columns={actorColumns}
            editHref={(a) => `/admin/actors/${a.actorId}`}
            hasMore={props.hasMore}
            loadingMore={props.loadingMore}
            onLoadMore={props.onLoadMore}
        />
    )
}
