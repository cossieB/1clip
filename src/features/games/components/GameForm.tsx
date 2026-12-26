import { AwaitedReturn } from "~/lib/utilityTypes";
import { getGameFn } from "../gamesApi";
import { MediaField, useGameForm } from "../hooks/useGameForm";
import styles from "./GameForm.module.css"
import shared from "~/components/Admin/Admin.module.css"
import { TextField } from "~/components/Forms/Textfield";
import { DropZone } from "~/components/Forms/DropZone";
import { ContentEditable } from "~/components/Forms/ContentEditable";
import { createSignal, For, Show } from "solid-js";
import { IframeFactory } from "~/features/posts/components/IframeFactory";
import { TagSelector } from "./TagSelector";
import { mediaSrc } from "~/utils/mediaSrc";
import { RenderMedia } from "~/components/RenderMedia";
import { InfoIcon, Trash2Icon } from "@lucide/solid";
import { PlatformSelector } from "./PlatformSelector";
import { CharacterEditor } from "~/components/CharacterEditor/CharacterEditor";
import { MetadataEditor } from "~/components/Forms/MetadataEditor";
import { AdminPage, Panel, RichText, SaveBar } from "~/components/Admin/AdminPage";
import { ArtworkPicker } from "~/components/Admin/ArtworkPicker";
import { CompanyPicker } from "~/components/Admin/CompanyPicker";
import { SteamArtwork, SteamImportBar } from "./SteamImportBar";
import type { SteamImport } from "../steamApi";
import { TrailerSchema } from "../utils/zod";
import { youtubeId } from "~/lib/youtube";

const MAX_MEDIA = 8

export function GameForm(props: { game?: AwaitedReturn<typeof getGameFn> }) {
    const {
        game,
        setGame,
        files,
        setFiles,
        setArtwork,
        missing,
        busy,
        handleSubmit
    } = useGameForm(props)
    const [editing, setEditing] = createSignal<{ m: typeof game.media[number], i: number } | null>(null)

    const stagedMedia = () => files().filter(x => x.field == MediaField.Media).map(x => x.file)
    const addMedia = (added: File[]) => setFiles(s => {
        s.push(...added.map(file => ({ file, field: MediaField.Media })))
    })

    function applySteam(data: SteamImport, artwork: SteamArtwork) {
        // only overwrite a field when Steam actually has something for it
        setGame(s => {
            s.steamId = data.steamId
            s.title = data.title
            if (data.summary) s.summary = data.summary
            if (data.releaseDate) s.releaseDate = data.releaseDate
            if (data.developer.match) {
                s.developerId = data.developer.match.companyId
                s.developerName = data.developer.match.name
            }
            if (data.publisher.match) {
                s.publisherId = data.publisher.match.companyId
                s.publisherName = data.publisher.match.name
            }
            if (data.platformIds.length) s.platforms = data.platformIds.map(platformId => ({ platformId }))
            if (data.genres.length) s.genres = data.genres
        })
        if (artwork.cover) setArtwork(MediaField.Cover, artwork.cover)
        if (artwork.banner) setArtwork(MediaField.Banner, artwork.banner)
        // importing twice must not double up the screenshots
        const staged = new Set(stagedMedia().map(f => f.name))
        addMedia(artwork.screenshots.filter(f => !staged.has(f.name)))
    }

    return (
        <AdminPage
            title={props.game ? game.title || "Untitled game" : "Add game"}
            back={{ href: "/admin/games", label: "games" }}
            actions={
                <Show when={props.game}>
                    <a class="button" href={`/games/${props.game!.gameId}`}>View page</a>
                </Show>
            }
        >
            <SteamImportBar
                steamId={props.game?.steamId ?? null}
                onSteamId={id => setGame(s => { s.steamId = id })}
                editing={!!props.game}
                screenshotSlots={() => MAX_MEDIA - stagedMedia().length}
                onImport={applySteam}
            />

            <form autocomplete="off" onSubmit={handleSubmit} novalidate>
                <div class={shared.columns}>
                    <div class={shared.stack}>
                        <Panel title="Details">
                            <TextField
                                label="Title"
                                required
                                value={game.title}
                                onInput={val => setGame(s => { s.title = val })}
                            />
                            <div class={shared.pair}>
                                <TextField
                                    label="Release date"
                                    type="date"
                                    value={game.releaseDate}
                                    onInput={val => setGame(s => { s.releaseDate = val })}
                                />
                            </div>
                            <div class={shared.pair}>
                                <CompanyPicker
                                    label="Developer"
                                    selected={game.developerName}
                                    onSelect={company => setGame(s => {
                                        s.developerId = company.companyId
                                        s.developerName = company.name
                                    })}
                                />
                                <CompanyPicker
                                    label="Publisher"
                                    selected={game.publisherName}
                                    onSelect={company => setGame(s => {
                                        s.publisherId = company.companyId
                                        s.publisherName = company.name
                                    })}
                                />
                            </div>
                            <RichText label="Summary">
                                <ContentEditable
                                    html={game.summary}
                                    setter={summary => setGame(s => { s.summary = summary })}
                                    label="Summary"
                                />
                            </RichText>
                        </Panel>

                        <Panel title="Trailer">
                            <TextField
                                label="YouTube link"
                                type="url"
                                required
                                placeholder="https://www.youtube.com/watch?v=…"
                                schema={TrailerSchema}
                                value={game.trailer}
                                onInput={val => setGame(s => { s.trailer = val })}
                            />
                            <Show when={youtubeId(game.trailer)}>
                                <div class={styles.trailer}>
                                    <IframeFactory link={game.trailer.trim()} />
                                </div>
                            </Show>
                        </Panel>

                        <Panel title="Screenshots and media">
                            <Show when={game.media.length}>
                                <ul class={styles.screenshots}>
                                    <For each={game.media}>
                                        {(m, i) => (
                                            <li>
                                                <RenderMedia contentType={m.contentType} url={mediaSrc(m.key)} />
                                                <div class={styles.tools}>
                                                    <button type="button" aria-label="Edit metadata" onClick={() => setEditing({ m, i: i() })}>
                                                        <InfoIcon size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        aria-label="Remove"
                                                        onClick={() => setGame(s => { s.media = s.media.filter(f => f.key != m.key) })}
                                                    >
                                                        <Trash2Icon size={16} />
                                                    </button>
                                                </div>
                                            </li>
                                        )}
                                    </For>
                                </ul>
                            </Show>
                            <DropZone
                                files={stagedMedia()}
                                onAdd={addMedia}
                                onRemove={removed => setFiles(s => s.filter(x => x.file != removed))}
                                accept="video/*,image/*,audio/*"
                                maxFiles={MAX_MEDIA}
                                maxSize={8 * 1024 * 1024}
                                onMetadataChange={(file, metadata) => setFiles(s => {
                                    const item = s.find(f => f.file == file)
                                    if (item) item.metadata = metadata
                                })}
                                getMetadata={file => files().find(f => f.file === file)?.metadata}
                            />
                        </Panel>

                        <Panel title="Cast">
                            <CharacterEditor
                                game={props.game ?? { gameId: 0, title: game.title }}
                                appearances={game.actors.map(a => ({
                                    ...a,
                                    actorName: a.name,
                                    gameTitle: game.title
                                }))}
                                onChange={appearances => {
                                    setGame(s => {
                                        // @ts-expect-error
                                        s.actors = appearances.map(ap => ({
                                            ...ap,
                                            name: ap.actorName
                                        }))
                                    })
                                }}
                            />
                        </Panel>
                    </div>

                    <div class={shared.stack}>
                        <Panel title="Artwork">
                            <div class={styles.cover}>
                                <ArtworkPicker
                                    label="Cover"
                                    ratio="2 / 3"
                                    image={game.cover}
                                    maxSize={2 * 1024 * 1024}
                                    onPick={file => setArtwork(MediaField.Cover, file)}
                                />
                            </div>
                            <ArtworkPicker
                                label="Banner"
                                ratio="16 / 6"
                                image={game.banner}
                                maxSize={4 * 1024 * 1024}
                                onPick={file => setArtwork(MediaField.Banner, file)}
                            />
                        </Panel>

                        <Panel title="Classification">
                            <PlatformSelector
                                value={game.platforms.map(platform => platform.platformId)}
                                onChange={platforms => setGame(g => {
                                    g.platforms = platforms.map(platformId => ({ platformId }))
                                })}
                            />
                            <TagSelector
                                genres={game.genres}
                                onUpdate={genres => setGame(s => { s.genres = genres })}
                            />
                        </Panel>
                    </div>
                </div>

                <SaveBar missing={missing()} busy={busy()} label={props.game ? "Save changes" : "Add game"} />
            </form>

            <Show when={editing()}>
                {(edit) =>
                    <MetadataEditor
                        onClose={() => setEditing(null)}
                        onSave={metadata => setGame(s => {
                            s.media[edit().i].metadata = metadata
                        })}
                        title={edit().m.key}
                        initial={edit().m.metadata}
                    />
                }
            </Show>
        </AdminPage>
    )
}
