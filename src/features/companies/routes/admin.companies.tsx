import { createMemo, createSignal } from "solid-js";
import { AdminListPage } from "~/components/Admin/AdminListPage";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { getCompaniesAdminFn } from "../companiesApi";
import { CompaniesDataGrid } from "../components/CompaniesDataGrid";

const LIMIT = 1000

export function AdminCompaniesRoute() {
    const [offset, setOffset] = createSignal(0)
    const [hasMore, setHasMore] = createSignal(true)
    const companies = createMemo(async (prev: AwaitedReturn<typeof getCompaniesAdminFn> = []) => {
        const next = await getCompaniesAdminFn({ limit: LIMIT, offset: offset() });
        if (next.length < LIMIT) setHasMore(false)
        return [...prev, ...next]
    })
    return (
        <AdminListPage title="Companies" addHref="/admin/companies/add" addLabel="Add company">
            <CompaniesDataGrid
                rows={companies()}
                onLoadMore={() => setOffset(companies().length)}
                hasMore={hasMore()}
            />
        </AdminListPage>
    )
}
