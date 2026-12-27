import z from "zod"
import { youtubeId } from "~/lib/youtube"

export const TrailerSchema = z.string().refine(link => youtubeId(link) !== null, "Paste a YouTube video link")

export const GameCreateSchema = z.object({
    title: z.string(),
    developerId: z.int(),
    publisherId: z.int(),
    banner: z.string(),
    cover: z.string(),
    summary: z.string().optional(),
    releaseDate: z.iso.date(),
    trailer: TrailerSchema.nullish(),
    steamId: z.int().positive().max(2_147_483_647).nullish(),
    media: z.array(z.object({
        key: z.string(),
        contentType: z.string(),
        metadata: z.record(z.string(), z.string()).optional()
    })),
    platforms: z.int().array(),
    genres: z.string().array(),
    characters: z.array(z.object({
        appearanceId: z.int().optional(),
        actorId: z.int(),
        character: z.string(),
        roleType: z.enum(['player character', 'major character', 'minor character'])
    })),
})

export const GameEditSchema = GameCreateSchema.partial().extend({ gameId: z.int() })

export const GetGamesSchema = z.object({
    developerId: z.coerce.number().int(),
    publisherId: z.coerce.number().int(),
    actorId: z.coerce.number().int(),
    platformId: z.coerce.number().int(),
    genre: z.string(),
    cursor: z.int(),
    fullTextSearch: z.string(),
    title: z.string()
}).partial()
    .extend({
        limit: z.int().default(50)
    })
    .optional()

export const GameFileSchema = z.object({
    prefix: z.string().optional(),
    files: z.array(z.object({
        filename: z.string(),
        contentType: z.string().startsWith("image/"),
        contentLength: z.int().max(8 * 1024 * 1024),
        metadata: z.record(z.string(), z.string()).optional()
    }))
})    