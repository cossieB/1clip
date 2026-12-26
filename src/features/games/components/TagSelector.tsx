import { createMemo, createSignal, For, Loading, Show } from "solid-js";
import { getAllGenresFn } from "../gamesApi";
import styles from "./TagSelector.module.css";
import { XIcon } from "@lucide/solid";

export type Props = {
    genres: string[];
    onUpdate: (val: string[]) => void;
};

const DELIMITER = /[;,]/;
const MAX_SUGGESTIONS = 12;

export function TagSelector(props: Props) {
    const allTags = createMemo(() => getAllGenresFn());
    const [inputValue, setInputValue] = createSignal("");

    let inputRef!: HTMLInputElement;

    const suggestions = createMemo(() => {
        const query = inputValue().trim().toLowerCase();
        const selected = new Set(props.genres);
        return allTags()
            .map(tag => tag.name)
            .filter(tag => !selected.has(tag) && (query === "" || tag.toLowerCase().includes(query)))
            .slice(0, MAX_SUGGESTIONS);
    });

    const addTags = (newTags: string[]) => {
        const cleaned = [...new Set(newTags.map(t => t.trim().toLowerCase()).filter(Boolean))]
            .filter(t => !props.genres.includes(t));
        if (cleaned.length) props.onUpdate([...props.genres, ...cleaned]);
    };

    const remove = (tag: string) => props.onUpdate(props.genres.filter(t => t !== tag));

    const handleInput = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
        const val = e.currentTarget.value;
        if (DELIMITER.test(val)) {
            const parts = val.split(DELIMITER);
            const trailing = parts.pop() ?? "";
            addTags(parts);
            setInputValue(trailing);
        } else {
            setInputValue(val);
        }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addTags([inputValue()]);
            setInputValue("");
        } else if (e.key === "Backspace" && inputValue() === "" && props.genres.length > 0) {
            props.onUpdate(props.genres.slice(0, -1));
        }
    };

    return (
        <div class={styles.root}>
            <label class={styles.label} for="genre-input">Genres</label>
            <div class={styles.box}>
                <For each={props.genres}>
                    {tag => (
                        <span class={styles.tag}>
                            {tag}
                            <button type="button" class={styles.removeBtn} aria-label={`Remove ${tag}`} onClick={() => remove(tag)}>
                                <XIcon size={12} />
                            </button>
                        </span>
                    )}
                </For>
                <input
                    id="genre-input"
                    ref={inputRef}
                    type="text"
                    value={inputValue()}
                    placeholder="Type, then press Enter"
                    class={styles.input}
                    onInput={handleInput}
                    onKeyDown={handleKeyDown}
                />
            </div>

            <Loading fallback={<p class={styles.status}>Loading genres…</p>}>
                <Show when={suggestions().length > 0}>
                    <div class={styles.suggestions}>
                        <For each={suggestions()}>
                            {tag => (
                                <button
                                    type="button"
                                    class={styles.suggestion}
                                    onClick={() => {
                                        addTags([tag]);
                                        setInputValue("");
                                        inputRef.focus();
                                    }}
                                >
                                    + {tag}
                                </button>
                            )}
                        </For>
                    </div>
                </Show>
            </Loading>
        </div>
    );
}
