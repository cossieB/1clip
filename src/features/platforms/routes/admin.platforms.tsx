import { createMemo, createSignal } from "solid-js";
import { AdminListPage } from "~/components/Admin/AdminListPage";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { getPlatformsAdminFn } from "../platformsApi";
import { PlatformsDataGrid } from "../components/PlatformsDataGrid";

const LIMIT = 1000

export function AdminPlatformsRoute() {
    const [offset, setOffset] = createSignal(0)
    const [hasMore, setHasMore] = createSignal(true)
    const platforms = createMemo(async (prev: AwaitedReturn<typeof getPlatformsAdminFn> = []) => {
        const next = await getPlatformsAdminFn({ limit: LIMIT, offset: offset() });
        if (next.length < LIMIT) setHasMore(false)
        return [...prev, ...next]
    })
    return (
        <AdminListPage title="Platforms" addHref="/admin/platforms/add" addLabel="Add platform">
            <PlatformsDataGrid
                rows={platforms()}
                onLoadMore={() => setOffset(platforms().length)}
                hasMore={hasMore()}
            />
        </AdminListPage>
    )
}
