import { createSignal, Show } from "solid-js"
import { mediaSrc } from "~/utils/mediaSrc"
import { formatBytes } from "../Forms/fileUtils"
import styles from "./ArtworkPicker.module.css"

type Props = {
    label: string
    /** A stored key or a blob: URL. The parent owns it, so imports and drops look the same */
    image?: string | null
    /** CSS aspect-ratio of the preview */
    ratio: string
    fit?: "cover" | "contain"
    maxSize?: number
    onPick: (file: File) => void
}

export function ArtworkPicker(props: Props) {
    const [over, setOver] = createSignal(false)
    const [error, setError] = createSignal("")
    const [broken, setBroken] = createSignal("")

    const pick = (files: FileList | null | undefined) => {
        const file = Array.from(files ?? []).find(f => f.type.startsWith("image/"))
        if (!file) return setError("Choose an image file.")
        const max = props.maxSize ?? 8 * 1024 * 1024
        if (file.size > max) return setError(`${formatBytes(file.size)} is too large. The limit is ${formatBytes(max)}.`)
        setError("")
        props.onPick(file)
    }

    const visible = () => props.image && broken() !== props.image ? props.image : undefined

    return (
        <div class={styles.field}>
            <span class={styles.label}>{props.label}</span>
            <label
                class={[styles.artDrop, { [styles.over]: over() }]}
                style={{ "aspect-ratio": props.ratio }}
                onDragOver={e => { e.preventDefault(); setOver(true) }}
                onDragLeave={() => setOver(false)}
                onDrop={e => {
                    e.preventDefault()
                    setOver(false)
                    pick(e.dataTransfer?.files)
                }}
            >
                <input
                    type="file"
                    accept="image/*"
                    aria-label={`${visible() ? "Replace" : "Add"} ${props.label.toLowerCase()}`}
                    onChange={e => {
                        pick(e.currentTarget.files)
                        e.currentTarget.value = ""
                    }}
                />
                <Show when={visible()} fallback={<span class={styles.empty}>Drop an image or click to browse</span>}>
                    <img
                        src={mediaSrc(visible()!)}
                        alt=""
                        style={{ "object-fit": props.fit ?? "cover" }}
                        onError={() => setBroken(props.image ?? "")}
                    />
                    <span class={styles.replace}>Replace</span>
                </Show>
            </label>
            <Show when={error()}>
                <p class={styles.error} role="alert">{error()}</p>
            </Show>
        </div>
    )
}
