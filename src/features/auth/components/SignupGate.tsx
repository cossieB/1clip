import { createEffect, createSignal, Loading, onSettled, Show, untrack, type Element } from "solid-js"
import { useSearchParams } from "@solidjs/router"
import { session } from "../authApi"

/** Mirrors the server rule in isGated.server.ts */
function access() {
    const user = session().data?.user
    if (!user) return "anonymous"
    return user.emailVerified ? "allowed" : "unverified"
}

function useAuthDialog() {
    const [, setSearch] = useSearchParams()
    return (dialog: "signup" | "signin") => setSearch({ dialog }, { replace: true })
}

/** Stays on the page after the dialog is closed, so there is a way back to it. */
export function SignupPrompt(props: { autoOpen?: boolean }) {
    const open = useAuthDialog()
    onSettled(() => {
        if (props.autoOpen && untrack(access) === "anonymous") open("signup")
    })

    return (
        <div class="cutout" style={{ padding: "1.5rem", "text-align": "center" }}>
            <Show
                when={access() === "unverified"}
                fallback={
                    <>
                        <p>Sign up to use filters and see more results.</p>
                        <button type="button" class="button primary" onClick={() => open("signup")}>Sign up</button>{" "}
                        <button type="button" class="button secondary" onClick={() => open("signin")}>Log in</button>
                    </>
                }
            >
                <p>Verify your email to use filters and see more results. Open the link we sent you, or resend it from the banner.</p>
            </Show>
        </div>
    )
}

/** For filtered views: without a verified account, the list never mounts. */
export function RequireSignup(props: { when: boolean; children: Element }) {
    return (
        <Show when={props.when} fallback={props.children}>
            <Loading>
                <Show when={access() === "allowed"} fallback={<SignupPrompt autoOpen />}>
                    {props.children}
                </Show>
            </Loading>
        </Show>
    )
}

/**
 * For infinite scroll. Call reachEnd() when the last item scrolls into view:
 * verified users get resume(), anonymous visitors get the dialog (once) and
 * unverified users get the inline prompt. Once verified, resume() runs
 * without them having to scroll again.
 */
export function useScrollGate(resume: () => void) {
    const open = useAuthDialog()
    const [blocked, setBlocked] = createSignal(false)
    let status: ReturnType<typeof access> | undefined // undefined while the session is loading
    let waiting = false
    let prompted = false

    function settle() {
        if (!waiting) return
        if (status === "allowed") {
            waiting = false
            setBlocked(false)
            resume()
        }
        else if (status) {
            setBlocked(true)
            if (status === "anonymous" && !prompted) {
                prompted = true
                open("signup")
            }
        }
    }

    createEffect(
        access,
        value => {
            status = value
            settle()
        })

    return {
        blocked,
        reachEnd() {
            waiting = true
            settle()
        }
    }
}
