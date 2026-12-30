import { SignupPrompt, useScrollGate } from "~/features/auth/components/SignupGate";
import { PAGE_SIZE } from "~/features/auth/publicRead";
import z from "zod";
import { GetGamesSchema } from "../utils/zod";
import { createEffect, createMemo, createSignal, Loading, onSettled, Show } from "solid-js";
import { getGamesFn } from "../gamesApi";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { paths } from "~/router";
import { PhotoCardGrid } from "~/components/CardLink/PhotoCardLink";
import { GameGridSkeleton } from "~/components/Skeletons/Skeletons";

type G = AwaitedReturn<typeof getGamesFn>

export function GamesList(props: { filters: z.input<typeof GetGamesSchema> }) {
    let done = false
    const [cursor, setCursor] = createSignal<number>()
    const games = createMemo(async (prev: G = []) => {
        const next = await getGamesFn({
            ...props.filters,
            limit: 50,
            cursor: cursor()
        })
        if (next.length === 0) done = true
        return [...prev, ...next]
    }, {
        deferStream: true
    })

    const gate = useScrollGate(() => {
        const last = games().at(-1)
        if (last) setCursor(last.gameId)
    })

    let observer: IntersectionObserver
    let lastItem: HTMLElement | undefined

    createEffect(
        () => games().length,
        () => {
            setTimeout(() => {
                const cards = document.querySelectorAll<HTMLElement>(`[data-game-id]`);
                if (cards.length === 0) return;
                lastItem && observer?.unobserve(lastItem);
                lastItem = cards[cards.length - 1];
                observer?.observe(lastItem);
            }, 50)
        }
    )

    onSettled(() => {
        observer = new IntersectionObserver(entries => {
            const last = entries.at(-1);
            if (last?.isIntersecting && !done) {
                const gameId = Number((last.target as HTMLElement).dataset.gameId);
                const item = games().find(game => game.gameId === gameId);
                if (item && games().length >= PAGE_SIZE) gate.reachEnd()
            }
        })
        return () => observer?.disconnect()
    })
    return (
        <Loading fallback={<GameGridSkeleton />}>
            <PhotoCardGrid
                arr={games()}
                getLabel={game => game.title}
                getPic={game => game.cover}
                getHref={game => paths.games(game.gameId)()}
                getAttr={game => ({
                    [`data-game-id`]: game.gameId.toString()
                })}
            />
            <Show when={gate.blocked()}>
                <SignupPrompt />
            </Show>
        </Loading>
    )
}
