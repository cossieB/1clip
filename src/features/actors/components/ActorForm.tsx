import * as api from "../actorsApi"
import { useUpload } from "~/hooks/useUpload";
import { ContentEditable } from "~/components/Forms/ContentEditable";
import { getPeopleSignedUrls } from "~/integrations/storageService/serverFn";
import { createSignal, createStore, Show, useContext } from "solid-js";
import { ToastContext } from "~/components/Toast/ToastProvider";
import { TextField } from "~/components/Forms/Textfield";
import { AwaitedReturn, Optional } from "~/lib/utilityTypes";
import { useToastError } from "~/hooks/useToastError";
import { CharacterEditor } from "~/components/CharacterEditor/CharacterEditor";
import { AdminPage, Panel, RichText, SaveBar } from "~/components/Admin/AdminPage";
import { ArtworkPicker } from "~/components/Admin/ArtworkPicker";
import shared from "~/components/Admin/Admin.module.css"

type Actor = NonNullable<Awaited<ReturnType<typeof api.getActorsWithCharactersFn>>>
type Char = Actor['characters'][number]

export function ActorForm(props: { actor?: Omit<Actor, 'characters'> & { characters: Optional<Char, 'appearanceId'>[] } }) {
    const abortController = new AbortController
    const { addToast } = useContext(ToastContext)
    const toastError = useToastError()
    const [actor, setActor] = createStore(() => ({
        actorId: props.actor?.actorId,
        name: props.actor?.name ?? "",
        bio: props.actor?.bio ?? "",
        photo: props.actor?.photo ?? "",
        characters: props.actor?.characters ?? []
    }))
    const { isUploading, setFiles, convertAndUpload } = useUpload(abortController)
    const [submitting, setSubmitting] = createSignal(false)

    const missing = () => [
        !actor.name.trim() && "name",
        !actor.photo && "photo",
        actor.characters.some(c => !c.character) && "character names",
    ].filter(Boolean) as string[]

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault()
        if (submitting()) return
        if (missing().length) return addToast({ text: `Still needed: ${missing().join(", ")}`, type: "warning" })
        setSubmitting(true)
        try {
            const files: AwaitedReturn<typeof convertAndUpload> = await convertAndUpload(getPeopleSignedUrls)
            const photo = files.at(0)?.key ?? actor.photo

            if (actor.actorId) {
                await api.editActorFn({ ...actor, photo, actorId: actor.actorId })
                setFiles(() => [])
                setActor(s => { s.photo = photo })
                addToast({ text: "Changes saved", type: "info" })
            }
            else {
                await api.createActorFn({ ...actor, photo })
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
            title={props.actor ? actor.name || "Untitled actor" : "Add actor"}
            back={{ href: "/admin/actors", label: "actors" }}
            actions={
                <Show when={props.actor}>
                    <a class="button" href={`/actors/${props.actor!.actorId}`}>View page</a>
                </Show>
            }
        >
            <form onSubmit={handleSubmit} autocomplete="off" novalidate>
                <div class={shared.columns}>
                    <div class={shared.stack}>
                        <Panel title="Details">
                            <TextField
                                label="Name"
                                value={actor.name}
                                onInput={val => setActor(s => { s.name = val })}
                            />
                            <RichText label="Bio">
                                <ContentEditable
                                    html={actor.bio}
                                    setter={bio => setActor(s => { s.bio = bio })}
                                    label="Bio"
                                />
                            </RichText>
                        </Panel>
                        <Panel title="Credits">
                            <CharacterEditor
                                actor={props.actor ?? { actorId: 0, name: actor.name }}
                                appearances={props.actor?.characters.map(char => ({
                                    ...char,
                                    actorId: props.actor!.actorId,
                                    actorName: props.actor!.name,
                                    gameTitle: char.title
                                }))}
                                onChange={appearances => {
                                    setActor(s => {
                                        s.characters = appearances.map(ap => ({
                                            ...ap,
                                            gameId: ap.gameId!,
                                            title: ap.gameTitle
                                        }))
                                    })
                                }}
                            />
                        </Panel>
                    </div>

                    <Panel title="Artwork">
                        <ArtworkPicker
                            label="Photo"
                            ratio="1 / 1"
                            image={actor.photo}
                            onPick={file => {
                                setFiles(() => [{ file, field: "photo" }])
                                setActor(s => { s.photo = URL.createObjectURL(file) })
                            }}
                        />
                    </Panel>
                </div>
                <SaveBar missing={missing()} busy={submitting() || isUploading()} label={props.actor ? "Save changes" : "Add actor"} />
            </form>
        </AdminPage>
    )
}
