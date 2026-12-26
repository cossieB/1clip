import { createMemo, Errored, Loading, Show } from "solid-js";
import styles from "./SteamGameCard.module.css";
import { getSteamGameFn } from "../gamesApi";

export default function SteamGameCard(props: { appId: number }) {
    // Load the card client-side after SSR so users don't get a CDN-cached price in the wrong currency.
    const game = createMemo(() => getSteamGameFn(props.appId), { ssrSource: "client" });

    const percent = () => {
        const { total_positive, total_reviews } = game();
        return total_reviews ? Math.round((total_positive / total_reviews) * 100) : null;
    };

    return (
        <Errored
            fallback={(_, reset) => (
                <article class={["card", styles.card]}>
                    <p class={styles.message} role="alert">This game couldn’t be loaded from Steam.</p>
                    <button class={`secondary ${styles.retry}`} onClick={reset}>Try again</button>
                </article>
            )}
        >
            <Loading
                on={props.appId}
                fallback={
                    <article class={["card", styles.card]} aria-busy="true">
                        <p class={styles.message}>Loading game…</p>
                    </article>
                }
            >
                <article class={["card", styles.card]}>
                    {/* <img class={styles.cover} src={game().header_image} alt="" /> */}

                    <div class={styles.body}>
                        {/* <header>
                            <h3 class={styles.title}>{game().name}</h3>
                            <p class={styles.date}>Released {game().release_date}</p>
                        </header>

                        <p class={styles.description}>{game().short_description}</p> */}

                        <div class={styles.reviews}>
                            <p>
                                <strong>{game().review_score_desc}</strong>
                                <Show when={percent() !== null}>
                                    {" "}{percent()}% of {game().total_reviews.toLocaleString("en-US")} reviews
                                </Show>
                            </p>
                            <Show when={percent() !== null}>
                                <div
                                    class={styles.meter}
                                    style={{ "--score": `${percent()}%` }}
                                    aria-hidden="true"
                                />
                            </Show>
                        </div>

                        <footer class={styles.footer}>
                            <p class={styles.pricing}>
                                <Show when={game().discount_percent > 0}>
                                    <span class={styles.discount}>-{game().discount_percent}%</span>
                                </Show>
                                <span class={styles.price}>{game().price}</span>
                                <Show when={game().discount_percent > 0}>
                                    <s class={styles.initial}>{game().initial_formatted}</s>
                                </Show>
                            </p>
                            <a
                                class="button secondary"
                                href={game().store_url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View on Steam
                            </a>
                        </footer>
                    </div>
                </article>
            </Loading>
        </Errored>
    );
}