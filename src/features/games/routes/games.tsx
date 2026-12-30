import { RequireSignup } from "~/features/auth/components/SignupGate";
import { useSearchParams } from "@solidjs/router";
import { paths } from "~/router";
import { GetGamesSchema } from "../utils/zod";
import { GamesList } from "../components/GamesList";
import { httpHeader, Show } from "@solidjs/web";
import { createMemo } from "solid-js";

export function GamesRoute() {
    const [_search] = useSearchParams(paths.games)
    {httpHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=604800")}

    // A string, so URL changes that aren't filters (like ?dialog=) stop here instead of
    // refetching the list and appending the same page again
    const filterKey = createMemo(() => JSON.stringify(GetGamesSchema.catch(undefined).parse(_search) ?? {}))

    return (
        // remount on a new filter to reset the infinite scroll
        <Show when={filterKey()} keyed>
            {key => {
                const filters = JSON.parse(key)
                const filtered = Object.keys(filters).some(name => name !== "limit" && filters[name] !== "")
                return (
                    <RequireSignup when={filtered}>
                        <GamesList filters={filters} />
                    </RequireSignup>
                )
            }}
        </Show>
    )
}