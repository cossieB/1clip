import * as api from "../companiesApi"
import { useUpload } from "~/hooks/useUpload";
import { countryList } from "~/utils/countryList";
import { ContentEditable } from "~/components/Forms/ContentEditable";
import { getLogoSignedUrls } from "~/integrations/storageService/serverFn";
import { createSignal, createStore, Show, untrack, useContext } from "solid-js";
import { ToastContext } from "~/components/Toast/ToastProvider";
import { TextField } from "~/components/Forms/Textfield";
import { FormSelect } from "~/components/Forms/FormSelect";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { useToastError } from "~/hooks/useToastError";
import { AdminPage, Panel, RichText, SaveBar } from "~/components/Admin/AdminPage";
import { ArtworkPicker } from "~/components/Admin/ArtworkPicker";
import shared from "~/components/Admin/Admin.module.css"

type Company = Awaited<ReturnType<typeof api.getCompanyFn>>

export function CompanyForm(props: { company?: Company, initialName?: string }) {
    const abortController = new AbortController
    const { addToast } = useContext(ToastContext)
    const toastError = useToastError()
    const initialName = untrack(() => props.initialName)
    const [company, setCompany] = createStore(() => ({
        companyId: props.company?.companyId,
        name: props.company?.name ?? initialName ?? "",
        country: props.company?.country,
        headquarters: props.company?.headquarters,
        logo: props.company?.logo ?? "",
        summary: props.company?.summary ?? ""
    }))
    const { isUploading, setFiles, convertAndUpload } = useUpload(abortController)
    const [submitting, setSubmitting] = createSignal(false)

    const missing = () => [
        !company.name.trim() && "name",
        !company.logo && "logo",
        !company.country && "country",
        !company.headquarters?.trim() && "headquarters",
        !company.summary && "summary",
    ].filter(Boolean) as string[]

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault()
        if (submitting()) return
        if (missing().length) return addToast({ text: `Still needed: ${missing().join(", ")}`, type: "warning" })
        setSubmitting(true)
        try {
            const files: AwaitedReturn<typeof convertAndUpload> = await convertAndUpload(getLogoSignedUrls)
            const logo = files.at(0)?.key ?? company.logo

            if (company.companyId) {
                await api.editCompanyFn({ ...company, logo, companyId: company.companyId })
                setFiles(() => [])
                setCompany(s => { s.logo = logo })
                addToast({ text: "Changes saved", type: "info" })
            }
            else {
                await api.createCompanyFn({ ...company, logo })
            }
        }
        catch (error) {
            toastError(error)
        }
        finally {
            setSubmitting(false)
        }
    }

    return (
        <AdminPage
            title={props.company ? company.name || "Untitled company" : "Add company"}
            back={{ href: "/admin/companies", label: "companies" }}
            actions={
                <Show when={props.company}>
                    <a class="button" href={`/companies/${props.company!.companyId}`}>View page</a>
                </Show>
            }
        >
            <form onSubmit={handleSubmit} autocomplete="off" novalidate>
                <div class={shared.columns}>
                    <Panel title="Details">
                        <TextField
                            label="Name"
                            value={company.name}
                            onInput={val => setCompany(s => { s.name = val })}
                        />
                        <div class={shared.pair}>
                            <div class="field">
                                <label>Country</label>
                                <FormSelect
                                    label="Choose a country"
                                    list={countryList}
                                    selected={company.country ?? null}
                                    setSelected={country => setCompany(s => { s.country = country })}
                                />
                            </div>
                            <TextField
                                label="Headquarters"
                                value={company.headquarters ?? ""}
                                onInput={val => setCompany(s => { s.headquarters = val })}
                            />
                        </div>
                        <RichText label="Summary">
                            <ContentEditable
                                html={company.summary}
                                setter={summary => setCompany(s => { s.summary = summary })}
                                label="Summary"
                            />
                        </RichText>
                    </Panel>

                    <Panel title="Artwork">
                        <ArtworkPicker
                            label="Logo"
                            ratio="16 / 9"
                            fit="contain"
                            image={company.logo}
                            onPick={file => {
                                setFiles(() => [{ file, field: "logo" }])
                                setCompany(s => { s.logo = URL.createObjectURL(file) })
                            }}
                        />
                    </Panel>
                </div>
                <SaveBar missing={missing()} busy={submitting() || isUploading()} label={props.company ? "Save changes" : "Add company"} />
            </form>
        </AdminPage>
    )
}
