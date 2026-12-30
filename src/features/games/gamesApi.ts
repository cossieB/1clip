import { gatedPage, isGated } from "../auth/isGated.server";
import { GET } from "@solidjs/web/server-functions";
import * as gamesRepository from "./gamesRepository";
import { getRequestEvent, respond } from "@solidjs/web";
import z from "zod";
import { GameCreateSchema, GameEditSchema, GetGamesSchema } from "./utils/zod";
import { zodSafeParse } from "~/utils/zodSafeParse";
import { ensureAdmin } from "../auth/authApi";
import { orphanedFileService } from "~/services/orphanedFileService";
import { storageService } from "~/integrations/storageService/index.server";
import { cacheAside } from "~/utils/cacheAside";
import { db } from "~/drizzle/db";
import { redis } from "~/utils/redis";

export const getGamesFn = GET(async (filters: z.input<typeof GetGamesSchema>) => {
    'use server'
    const data = zodSafeParse(GetGamesSchema, filters)
    if (await isGated(data, ["developerId", "publisherId", "actorId", "platformId"])) return gatedPage()
    try {
        const games = await gamesRepository.findAll(data)
        return respond(games, {
            headers: {
                "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400"
            }
        })
    } catch (error) {
        console.error(error)
        throw error
    }
})

export const getGameFn = GET(async (gameId: number) => {
    'use server'
    const data = zodSafeParse(z.int().positive(), gameId);
    const game = await gamesRepository.findById(data);
    return respond(game ?? null, {
        headers: {
            "Cache-Control": game ? "public, max-age=604800, stale-while-revalidate=86400" : "public, max-age=300",
            ...(game && {
                "Last-Modified": (game.dateModified ?? game.dateAdded).toUTCString()
            })
        }
    });
})

export async function createGameFn(g: z.input<typeof GameCreateSchema>) {
    'use server'
    const data = zodSafeParse(GameCreateSchema, g)
    await ensureAdmin()
    const { platforms, genres, characters, ...game } = data;
    const result = await gamesRepository.createGame(game, { platforms, media: [], genres, characters })
    return result
}

export async function updateGameFn(g: z.input<typeof GameEditSchema>) {
    'use server'
    const data = zodSafeParse(GameEditSchema, g)
    await ensureAdmin()
    const { gameId, media, platforms, genres, characters, ...game } = data;
    try {
        const [old] = await gamesRepository.updateGame(gameId, game, { platforms, media, genres, characters })
        if (data.cover) {
            orphanedFileService.removePendingUpload(data.cover);
            (data.cover != old.oldCover) && storageService.moveToDeletedBucket(old.oldCover)
        }
        if (data.banner) {
            orphanedFileService.removePendingUpload(data.banner);
            (data.banner != old.oldBanner) && storageService.moveToDeletedBucket(old.oldBanner)
        }
    }
    catch (error) {
        console.error(error)
        throw error
    }
}

export const getSimilarGamesFn = GET(async (gameId: number) => {
    'use server'
    const data = zodSafeParse(z.int(), gameId);
    const result = await cacheAside(`similar:${data}`, () => gamesRepository.similarGames(data), 604800);
    return respond(result, {
        headers: {
            "Cache-Control": "public, max-age=604800, stale-while-revalidate=604800"
        }
    })
})

export const getAllGenresFn = GET(async () => {
    'use server'
    const res = await db.query.genres.findMany({
        orderBy: {
            name: "asc"
        }
    });
    return respond(res, {
        headers: {
            "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400"
        }
    })
})

export const getGamesAdminFn = GET(async (filters: z.input<typeof GetGamesSchema>) => {
    'use server'
    const games = await getGamesFn(filters)
    return respond(games, {
        headers: {
            "Cache-Control": "no-store"
        }
    })
})

export const getSteamGameFn = GET(async (id: number) => {
    'use server'
    const STEAM_CACHE_TTL = 60 * 60 * 24;

    const appIdSchema = z.number().int().positive();
    const appid = zodSafeParse(appIdSchema, id)

    type SteamGame = {
        appid: number;
        name: string;
        header_image: string;
        short_description: string;
        release_date: string;
        price: string;
        discount_percent: number;
        initial_formatted: string | null;
        review_score_desc: string;
        total_reviews: number;
        total_positive: number;
        store_url: string;
    }

    const countryCode = getRequestEvent()?.request.headers.get("CF-IPCountry")?.toLowerCase() ?? "us"
    // Price depends on the country, so the cache key must too
    const cacheKey = `steam:game:v2:${appid}:${countryCode}`;

    // 1. Check Redis cache
    const cached = await redis.get(cacheKey);

    if (cached) {
        return JSON.parse(cached) as SteamGame;
    }

    // 2. Fetch Steam game details and reviews concurrently
    const detailsParams = new URLSearchParams({
        appids: String(appid),
        cc: countryCode,
        l: "english",
    });

    const reviewsParams = new URLSearchParams({
        input_json: JSON.stringify({
            appid,
            languages: ["all"], // defaults to English only
            filter: 1,          // Recent
            review_type: 0,     // All (required to get the score totals)
            purchase_type: 0,   // Steam purchases, like the store score
            num_per_page: 1,    // we only need query_summary
        }),
    });

    const [detailsRes, reviewsRes] = await Promise.all([
        fetch(`https://store.steampowered.com/api/appdetails?${detailsParams}`),
        fetch(`https://api.steampowered.com/IUserReviewsService/GetAppReviews/v1/?${reviewsParams}`),
    ]);

    if (!detailsRes.ok) {
        throw respond(new Error("Steam request failed"), {
            status: 502
        });
    }

    const detailsJson = await detailsRes.json();
    const game = detailsJson[appid]?.data;

    if (!detailsJson[appid]?.success || !game) {
        throw respond(new Error("Game not found"), {
            status: 404
        });
    }

    // Reviews are optional: a failure or rate limit (429) shouldn't break the page
    const reviewsJson = reviewsRes.ok ? await reviewsRes.json() : null;
    const summary = reviewsJson?.response?.query_summary;

    // 3. Build response
    const result: SteamGame = {
        appid,
        name: game.name,
        header_image: game.header_image,
        short_description: game.short_description,
        release_date: game.release_date?.date ?? "Unknown",
        price: game.is_free
            ? "Free to Play"
            : game.price_overview?.final_formatted ?? "N/A",
        discount_percent: game.price_overview?.discount_percent ?? 0,
        initial_formatted: game.price_overview?.initial_formatted || null,
        review_score_desc: summary?.review_score_desc ?? "No user reviews",
        total_reviews: summary?.total_reviews ?? 0,
        total_positive: summary?.total_positive ?? 0,
        store_url: `https://store.steampowered.com/app/${appid}/`,
    };

    // 4. Cache for 24 hours, but never cache missing review data
    if (summary) {
        await redis.set(cacheKey, JSON.stringify(result), {
            EX: STEAM_CACHE_TTL,
        });
    }

    return result;
});