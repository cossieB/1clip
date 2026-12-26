import { AdminDataGrid, Column } from "~/components/DataGrid/AdminDataGrid"
import { getCompaniesAdminFn } from "../companiesApi"
import { EntityGridProps, isoDate } from "~/components/DataGrid/EntityDataGrids"

type CompanyRow = Awaited<ReturnType<typeof getCompaniesAdminFn>>[number]

const companyColumns: Column<CompanyRow>[] = [
    { header: "Headquarters", cell: (c) => c.headquarters ?? "None" },
    { header: "Country", cell: (c) => c.country ?? "None" },
    { header: "Added", kind: "num", cell: (c) => isoDate(c.dateAdded) },
    { header: "ID", kind: "num", cell: (c) => c.companyId },
]

export function CompaniesDataGrid(props: EntityGridProps<CompanyRow>) {
    return (
        <AdminDataGrid
            caption="Companies"
            noun="companies"
            rows={props.rows}
            getName={c => c.name}
            getImage={c => c.logo}
            columns={companyColumns}
            editHref={(c) => `/admin/companies/${c.companyId}`}
            hasMore={props.hasMore}
            loadingMore={props.loadingMore}
            onLoadMore={props.onLoadMore}
        />
    )
}
