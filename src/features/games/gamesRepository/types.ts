import z from "zod"
import { GameCreateSchema, GetGamesSchema } from "../utils/zod"

export type GameQueryFilters = Partial<NonNullable<z.output<typeof GetGamesSchema>>>

export type GameInsert = {
    platforms: number[]
    genres: string[]
    media: { key: string, contentType: string, metadata?: Record<string, string> }[],
    characters: z.infer<typeof GameCreateSchema>['characters']
}