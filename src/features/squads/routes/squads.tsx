import { RequireSignup } from "~/features/auth/components/SignupGate";
import { Show } from "@solidjs/web";
import { SquadList } from "../components/SquadList";
import { useSearchParams } from "@solidjs/router";
import { paths } from "~/router";
import { SiteTitle } from "~/components/CustomSiteTitle";

export function SquadsPage() {
    const [search] = useSearchParams(paths.squads)

    // read only the filtering params, so opening ?dialog= doesn't remount the list
    const filters = () => ({ gameId: Number(search?.gameId) || undefined })

    return (
        <Show when={filters()} keyed>
            {(f) => (
                <>
                <SiteTitle> Squads </SiteTitle>
                <RequireSignup when={Object.values(f).some(Boolean)}>
                    <SquadList filters={f} />
                </RequireSignup>
                </>
            )}
        </Show>        
    )
}