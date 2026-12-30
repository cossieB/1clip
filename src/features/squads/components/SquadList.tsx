import { SignupPrompt, useScrollGate } from "~/features/auth/components/SignupGate";
import { PAGE_SIZE } from "~/features/auth/publicRead";
import { createEffect, createMemo, createSignal, For, Loading, onSettled, refresh, Show } from "solid-js";
import { getSquadsFn } from "../squadsApi";
import { SquadBlock } from "./SquadBlock";
import { session } from "~/features/auth/authApi";
import { AwaitedReturn } from "~/lib/utilityTypes";
import { ReactiveSet } from "@solid-primitives/set";

type Props = {
    filters?: {
        gameId?: number
        userId?: string
        username?: string
    }
}

export function SquadList(props: Props) {
    const [cursor, setCursor] = createSignal<number>()
    let done = false
    let lastItem: HTMLElement | undefined
    const deleted = new ReactiveSet<number>()
    const squads = createMemo(async (prev: AwaitedReturn<typeof getSquadsFn> = []) => {
        const next = await getSquadsFn({
            ...props.filters,
            cursor: cursor()
        })
        return [...prev, ...next]
    })

    const gate = useScrollGate(() => {
        const last = squads().at(-1)
        if (last) setCursor(last.squadId)
    })

    let observer: IntersectionObserver

    createEffect(
        () => squads().length,
        () => {
            setTimeout(() => {
                const cards = document.querySelectorAll<HTMLElement>(`[data-squad-id]`);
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
                const squadId = Number((last.target as HTMLElement).dataset.squadId);
                const item = squads().find(squad => squad.squadId === squadId);
                if (item && squads().length >= PAGE_SIZE) gate.reachEnd()
            }
        })
        return () => observer?.disconnect()
    })


    return (
        <Loading>
            <For each={squads().filter(x => !deleted.has(x.squadId))}>
                {squad => <SquadBlock
                    squad={squad}
                    onDelete={() => deleted.add(squad.squadId)}
                />}
            </For>
            <Show when={gate.blocked()}>
                <SignupPrompt />
            </Show>
        </Loading>
    )

}