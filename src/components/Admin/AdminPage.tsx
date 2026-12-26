import { ParentProps, Show } from "solid-js"
import { JSX } from "@solidjs/web/jsx-runtime"
import { Title } from "@solidjs/meta"
import styles from "./Admin.module.css"

type Props = ParentProps<{
    title: string
    back?: { href: string, label: string }
    actions?: JSX.Element
}>

export function AdminPage(props: Props) {
    return (
        <div class={styles.page}>
            <Title>{`${props.title} · 1Clip admin`}</Title>
            <header class={styles.header}>
                <div>
                    <Show when={props.back}>
                        {back => <a class={styles.back} href={back().href}>Back to {back().label}</a>}
                    </Show>
                    <h1>{props.title}</h1>
                </div>
                <div class={styles.headerActions}>{props.actions}</div>
            </header>
            {props.children}
        </div>
    )
}

export function Panel(props: ParentProps<{ title: string }>) {
    return (
        <section class={styles.panel}>
            <h2>{props.title}</h2>
            {props.children}
        </section>
    )
}

export function RichText(props: ParentProps<{ label: string }>) {
    return (
        <div class={styles.editor} role="group" aria-label={props.label}>
            <span class={styles.editorLabel}>{props.label}</span>
            {props.children}
        </div>
    )
}

/**
 * The submit button stays clickable while fields are missing, so that clicking it
 * can never silently do nothing. The bar says what is left to do.
 */
export function SaveBar(props: { missing: string[], busy: boolean, label: string }) {
    return (
        <div class={styles.saveBar}>
            <p role="status" data-missing={props.missing.length ? "" : undefined}>
                {props.missing.length ? `Still needed: ${props.missing.join(", ")}` : "All required fields are filled in"}
            </p>
            <button class="primary" type="submit" disabled={props.busy}>
                {props.busy ? "Saving…" : props.label}
            </button>
        </div>
    )
}
