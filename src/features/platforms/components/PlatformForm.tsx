import * as api from "../platformsApi"
import { useUpload } from "~/hooks/useUpload";
import { ContentEditable } from "~/components/Forms/ContentEditable";
import { getLogoSignedUrls } from "~/integrations/storageService/serverFn";
import { createSignal, createStore, Show, useContext } from "solid-js";
import { ToastContext } from "~/components/Toast/ToastProvider";
import { TextField } from "~/components/Forms/Textfield";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { useToastError } from "~/hooks/useToastError";
import { AdminPage, Panel, RichText, SaveBar } from "~/components/Admin/AdminPage";
import { ArtworkPicker } from "~/components/Admin/ArtworkPicker";
import shared from "~/components/Admin/Admin.module.css"

type Platform = Awaited<ReturnType<typeof api.getPlatformFn>>

export function PlatformForm(props: { platform?: Platform }) {
    const abortController = new AbortController
    const { addToast } = useContext(ToastContext)
    const toastError = useToastError()
    const [platform, setPlatform] = createStore(() => ({
        platformId: props.platform?.platformId,
        name: props.platform?.name ?? "",
        releaseDate: props.platform?.releaseDate ?? "",
        logo: props.platform?.logo ?? "",
        summary: props.platform?.summary ?? ""
    }))
    const { isUploading, setFiles, convertAndUpload } = useUpload(abortController)
    const [submitting, setSubmitting] = createSignal(false)

    const missing = () => [
        !platform.name.trim() && "name",
        !platform.logo && "logo",
        !platform.releaseDate && "release date",
        !platform.summary && "summary",
    ].filter(Boolean) as string[]

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault()
        if (submitting()) return
        if (missing().length) return addToast({ text: `Still needed: ${missing().join(", ")}`, type: "warning" })
        setSubmitting(true)
        try {
            const files: AwaitedReturn<typeof convertAndUpload> = await convertAndUpload(getLogoSignedUrls)
            const logo = files.at(0)?.key ?? platform.logo

            if (platform.platformId) {
                await api.editPlatformFn({ ...platform, logo, platformId: platform.platformId })
                setFiles(() => [])
                setPlatform(s => { s.logo = logo })
                addToast({ text: "Changes saved", type: "info" })
            }
            else {
                await api.createPlatformFn({ ...platform, logo })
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
            title={props.platform ? platform.name || "Untitled platform" : "Add platform"}
            back={{ href: "/admin/platforms", label: "platforms" }}
            actions={
                <Show when={props.platform}>
                    <a class="button" href={`/platforms/${props.platform!.platformId}`}>View page</a>
                </Show>
            }
        >
            <form onSubmit={handleSubmit} autocomplete="off" novalidate>
                <div class={shared.columns}>
                    <Panel title="Details">
                        <TextField
                            label="Name"
                            value={platform.name}
                            onInput={val => setPlatform(s => { s.name = val })}
                        />
                        <div class={shared.pair}>
                            <TextField
                                label="Release date"
                                type="date"
                                value={platform.releaseDate}
                                onInput={val => setPlatform(s => { s.releaseDate = val })}
                            />
                        </div>
                        <RichText label="Summary">
                            <ContentEditable
                                html={platform.summary}
                                setter={summary => setPlatform(s => { s.summary = summary })}
                                label="Summary"
                            />
                        </RichText>
                    </Panel>

                    <Panel title="Artwork">
                        <ArtworkPicker
                            label="Logo"
                            ratio="16 / 9"
                            fit="contain"
                            image={platform.logo}
                            onPick={file => {
                                setFiles(() => [{ file, field: "logo" }])
                                setPlatform(s => { s.logo = URL.createObjectURL(file) })
                            }}
                        />
                    </Panel>
                </div>
                <SaveBar missing={missing()} busy={submitting() || isUploading()} label={props.platform ? "Save changes" : "Add platform"} />
            </form>
        </AdminPage>
    )
}
