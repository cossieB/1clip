import { useUpload } from "~/hooks/useUpload"
import * as gamesApi from "../gamesApi"
import { getGamesSignedUrls } from "~/integrations/storageService/serverFn"
import { Platform, RoleType } from "~/drizzle/models"
import { createSignal, createStore, snapshot, useContext } from "solid-js"
import { ToastContext } from "~/components/Toast/ToastProvider"
import { useToastError } from "~/hooks/useToastError"
import { useNavigate } from "@solidjs/router"
import { paths } from "~/router"
import { youtubeId } from "~/lib/youtube"

export type Game = Awaited<ReturnType<typeof gamesApi.getGameFn>>

export enum MediaField {
    Cover = "cover",
    Banner = "banner",
    Media = "media"
}

type Cast = {
    appearanceId?: number
    gameId: number
    gameTitle: string
    actorId: number
    name: string
    character: string
    roleType: RoleType
}

export function useGameForm(props: { game?: Game }) {
    const navigate = useNavigate()
    const { addToast } = useContext(ToastContext);
    const toastError = useToastError()
    const abortController = new AbortController
    const [game, setGame] = createStore(() => ({
        gameId: props.game?.gameId,
        steamId: props.game?.steamId ?? null as number | null,
        title: props.game?.title ?? "",
        cover: props.game?.cover ?? "",
        banner: props.game?.banner ?? "",
        developerId: props.game?.developerId ?? 0,
        developerName: props.game?.developer.name ?? "",
        publisherId: props.game?.publisherId ?? 0,
        publisherName: props.game?.publisher.name ?? "",
        summary: props.game?.summary ?? "",
        media: props.game?.media ?? [],
        platforms: props.game?.platforms as Pick<Platform, 'platformId'>[] ?? [],
        trailer: props.game?.trailer ?? "",
        releaseDate: props.game?.releaseDate ?? "",
        genres: props.game?.genres ?? [],
        actors: props.game?.actors ?? []
    }))

    const { setFiles, isUploading, files, convertAndUpload } = useUpload(abortController)
    const [submitting, setSubmitting] = createSignal(false)

    /** Stage a new cover or banner, replacing whatever was staged before */
    function setArtwork(field: MediaField.Cover | MediaField.Banner, file: File) {
        setGame(g => { g[field] = URL.createObjectURL(file) })
        setFiles(s => [...s.filter(f => f.field !== field), { field, file }])
    }

    const missing = () => [
        !game.title.trim() && "title",
        !game.releaseDate && "release date",
        !game.developerId && "developer",
        !game.publisherId && "publisher",
        !youtubeId(game.trailer) && "YouTube trailer",
        !game.cover && "cover",
        !game.banner && "banner",
        game.platforms.length === 0 && "platform",
        game.actors.some(role => !role.character) && "character names",
    ].filter(Boolean) as string[]

    const uploadWrapper = async (id: number) => {
        const uploadResult = await convertAndUpload(getGamesSignedUrls, `games/${id}`)
        const newCover = uploadResult.find(x => x.field === MediaField.Cover)?.key
        const newBanner = uploadResult.find(x => x.field === MediaField.Banner)?.key
        const media = uploadResult
            .filter(x => x.field === MediaField.Media)
            .map(x => ({
                contentType: (x.convertedFile ?? x.file).type,
                key: x.key,
                metadata: x.metadata
            }))
            .concat(game.media as { key: string, contentType: string, metadata: Record<string, string> }[])
        return { newCover, newBanner, media }
    }

    async function save(gameId: number) {
        const { media, newCover, newBanner } = await uploadWrapper(gameId)
        const { gameId: _, ...rest } = snapshot(game)

        await gamesApi.updateGameFn({
            ...rest,
            trailer: rest.trailer.trim(),
            cover: newCover,
            banner: newBanner,
            gameId,
            media,
            platforms: rest.platforms.map(platform => platform.platformId),
            characters: rest.actors
        })

        // the staged files are stored now; keeping them would upload them again on the next save
        setFiles(() => [])
        setGame(s => {
            s.media = media as typeof s.media
            if (newCover) s.cover = newCover
            if (newBanner) s.banner = newBanner
        })
    }

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        if (submitting()) return
        if (missing().length) {
            addToast({ text: `Still needed: ${missing().join(", ")}`, type: "warning" })
            return
        }
        setSubmitting(true)
        try {
            if (game.gameId) {
                await save(game.gameId)
                addToast({ text: "Changes saved", type: "info" })
                return
            }

            const { gameId: _, ...rest } = snapshot(game)
            const newId = await gamesApi.createGameFn({
                ...rest,
                trailer: rest.trailer.trim(),
                cover: "q.png",
                banner: "users/default_banner.jpg",
                platforms: rest.platforms.map(platform => platform.platformId),
                characters: rest.actors
            })
            // if the upload below fails, the next save updates this game instead of creating another
            setGame(s => { s.gameId = newId })

            await save(newId)
            addToast({ text: "Game added", type: "info" })
            navigate(paths.admin.games(newId))
        }
        catch (error) {
            toastError(error)
        }
        finally {
            setSubmitting(false)
        }
    }

    return {
        game,
        setGame,
        files,
        setFiles,
        setArtwork,
        missing,
        busy: () => submitting() || isUploading(),
        handleSubmit
    }
}
