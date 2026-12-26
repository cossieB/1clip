import { createMemo, createSignal, For, Show } from "solid-js"
import styles from "./AdminDataGrid.module.css"
import { JSX } from "@solidjs/web/jsx-runtime"
import { mediaSrc } from "~/utils/mediaSrc"

export type Column<T> = {
    header: string
    cell: (row: T) => JSX.Element
    /** "num" uses tabular figures */
    kind?: "num"
}

type AdminDataGridProps<T> = {
    /** Accessible table caption, e.g. "Companies" */
    caption: string
    /** Plural noun for the row count, e.g. "companies" */
    noun: string
    rows: T[]
    /** The first, linked column. Also what the filter box searches */
    getName: (row: T) => string
    /** Stored key of the thumbnail shown next to the name */
    getImage: (row: T) => string | null | undefined
    columns: Column<T>[]
    editHref: (row: T) => string
    /** Show the "Load more" button. Pass `rows.length >= limit` from the parent. */
    hasMore?: boolean
    loadingMore?: boolean
    onLoadMore?: () => void
}

export function AdminDataGrid<T>(props: AdminDataGridProps<T>) {
    const [filter, setFilter] = createSignal("")
    const visible = createMemo(() => {
        const query = filter().trim().toLowerCase()
        return query ? props.rows.filter(row => props.getName(row).toLowerCase().includes(query)) : props.rows
    })

    return (
        <section class={styles.grid}>
            <div class={styles.toolbar}>
                <input
                    type="search"
                    value={filter()}
                    placeholder={`Filter ${props.noun} by name`}
                    aria-label={`Filter ${props.noun} by name`}
                    onInput={e => setFilter(e.currentTarget.value)}
                />
                <p aria-live="polite">
                    {filter().trim() ? `${visible().length} of ${props.rows.length}` : props.rows.length} {props.noun}
                </p>
            </div>

            <div class={styles.scroll}>
                <table class={styles.table}>
                    <caption class={styles.srOnly}>{props.caption}</caption>
                    <thead>
                        <tr>
                            <th scope="col">Name</th>
                            <For each={props.columns}>
                                {col => <th scope="col">{col.header}</th>}
                            </For>
                        </tr>
                    </thead>
                    <tbody>
                        <For
                            each={visible()}
                            fallback={
                                <tr>
                                    <td colspan={props.columns.length + 1} class={styles.empty}>
                                        {props.rows.length ? `No ${props.noun} match that name.` : `No ${props.noun} yet. Add the first one.`}
                                    </td>
                                </tr>
                            }
                        >
                            {row => (
                                <tr>
                                    <th scope="row">
                                        <a class={styles.name} href={props.editHref(row)}>
                                            <span class={styles.thumb}>
                                                <Show when={props.getImage(row)}>
                                                    {image => <img src={mediaSrc(image())} alt="" loading="lazy" />}
                                                </Show>
                                            </span>
                                            {props.getName(row)}
                                        </a>
                                    </th>
                                    <For each={props.columns}>
                                        {col => <td class={col.kind === "num" ? styles.num : undefined}>{col.cell(row)}</td>}
                                    </For>
                                </tr>
                            )}
                        </For>
                    </tbody>
                </table>
            </div>

            <Show when={props.hasMore}>
                <button
                    type="button"
                    class={["secondary", styles.more]}
                    disabled={props.loadingMore}
                    onClick={() => props.onLoadMore?.()}
                >
                    {props.loadingMore ? "Loading…" : "Load more"}
                </button>
            </Show>
        </section>
    )
}
