import { SignupPrompt, useScrollGate } from "~/features/auth/components/SignupGate";
import { PAGE_SIZE } from "~/features/auth/publicRead";
import { createEffect, createMemo, createSignal, For, Loading, onSettled, Repeat, Show } from "solid-js";
import { PostFilters } from "../utils/zod";
import { getPostsFn } from "../postsApi";
import { useViewPost } from "../hooks/useViewPost";
import { PostBlock } from "./PostBlock";
import { PostSkeleton } from "~/components/Skeletons/Skeletons";
import { ReactiveSet } from "@solid-primitives/set";

type Post = Awaited<ReturnType<typeof getPostsFn>>[number] & { deleted?: boolean }

export function PostList(props: { filters?: PostFilters }) {
    const deleted = new ReactiveSet<number>()
    const [cursor, setCursor] = createSignal<NonNullable<Parameters<typeof getPostsFn>[0]>['cursor']>()
    let lastPostId = -1
    let done = false
    const posts = createMemo(async (previous: Post[] = []) => {
        const next = await getPostsFn({
            ...props.filters,
            cursor: cursor()
        })
        if (next.length === 0) done = true
        return [...previous, ...next]
    }, {

    })
    const addPostToSet = useViewPost()

    const gate = useScrollGate(() => {
        const last = posts().at(-1)
        if (last) setCursor(last.postId)
    })

    let observer: IntersectionObserver

    createEffect(
        () => posts().length,
        () => {
            setTimeout(() => {
                const cards = document.querySelectorAll(`[data-post-id]`);
                lastPostId = Number((cards.item(cards.length - 1) as HTMLElement)?.dataset.postId) || -1
                cards.forEach(card => observer.observe(card))
            }, 50)
        }
    )

    onSettled(() => {
        observer = new IntersectionObserver(entries => {
            entries.forEach((entry, i) => {
                const postId = Number((entry.target as HTMLElement).dataset.postId)
                if (entry.isIntersecting) addPostToSet(postId)
                if ((postId == lastPostId) && entry.isIntersecting && !done) {
                    if (posts().length >= PAGE_SIZE) gate.reachEnd()
                }

            })
        })
        return () => observer?.disconnect()
    })

    return (
        <Loading fallback={<Skeleton />}>
            <For each={posts().filter(x => !deleted.has(x.postId))}>
                {post => <PostBlock
                    post={post}
                    onDelete={() => {
                        deleted.add(post.postId)
                    }}
                />}
            </For>
            <Show when={gate.blocked()}>
                <SignupPrompt />
            </Show>
        </Loading>
    )
}

function Skeleton() {
    return (
        <Repeat count={5} >
            {i => <PostSkeleton />}
        </Repeat>
    )
}