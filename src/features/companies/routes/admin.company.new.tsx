import { useSearchParams } from "@solidjs/router";
import { untrack } from "solid-js";
import { CompanyForm } from "../components/CompanyForm";

export function AdminCompanyCreate() {
    // the Steam import links here with ?name= for companies it couldn't match
    const [search] = useSearchParams()
    const name = untrack(() => search.name)
    return <CompanyForm initialName={typeof name === "string" ? name : undefined} />
}
