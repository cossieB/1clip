import { RequireSignup } from "~/features/auth/components/SignupGate";
import { Show } from "@solidjs/web";
import { PostList } from "../components/PostList";
import { useSearchParams } from "@solidjs/router";
import { paths } from "~/router";
import { SiteTitle } from "~/components/CustomSiteTitle";

export function PostsPage() {
    const [search] = useSearchParams(paths.posts)

    // read only the filtering params, so opening ?dialog= doesn't remount the list
    const filters = () => ({ tag: search?.tag, gameId: Number(search?.gameId) || undefined })

    return (
        // remount the PostList component to reset the infinite scroll
        <Show when={filters()} keyed>
            {(f) => (
                <>
                <SiteTitle> Posts </SiteTitle>
                <RequireSignup when={Object.values(f).some(Boolean)}>
                    <PostList filters={f} />
                </RequireSignup>
                </>
            )}
        </Show>
    )
}
