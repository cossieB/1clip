import { createMemo, createSignal } from "solid-js";
import { AdminListPage } from "~/components/Admin/AdminListPage";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { getActorsAdminFn } from "../actorsApi";
import { ActorsDataGrid } from "../components/ActorsDataGrid";

const LIMIT = 1000

export function AdminActorsRoute() {
    const [offset, setOffset] = createSignal(0)
    const [hasMore, setHasMore] = createSignal(true)
    const actors = createMemo(async (prev: AwaitedReturn<typeof getActorsAdminFn> = []) => {
        const next = await getActorsAdminFn({ limit: LIMIT, offset: offset() });
        if (next.length < LIMIT) setHasMore(false)
        return [...prev, ...next]
    })
    return (
        <AdminListPage title="Actors" addHref="/admin/actors/add" addLabel="Add actor">
            <ActorsDataGrid
                rows={actors()}
                onLoadMore={() => setOffset(actors().length)}
                hasMore={hasMore()}
            />
        </AdminListPage>
    )
}
