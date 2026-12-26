import { Show } from "solid-js"
import { searchCompaniesAdminFn } from "~/features/companies/companiesApi"
import { SearchAutocomplete } from "../SearchAutocomplete/SearchAutocomplete"
import styles from "./CompanyPicker.module.css"

type Props = {
    label: string
    selected: string
    onSelect: (company: { companyId: number, name: string }) => void
}

export function CompanyPicker(props: Props) {
    return (
        <div class={styles.field}>
            <span class={styles.label}>{props.label}</span>
            <Show when={props.selected} fallback={<span class={styles.none}>None selected</span>}>
                <span class={styles.selected}>{props.selected}</span>
            </Show>
            <SearchAutocomplete
                label={`Search for a ${props.label.toLowerCase()}`}
                noun="companies"
                search={name => searchCompaniesAdminFn(name)}
                getLabel={company => company.name}
                onSelect={props.onSelect}
                clearOnSelect
            />
        </div>
    )
}
