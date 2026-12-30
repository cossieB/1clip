import { createMemo, For, Loading } from "solid-js"
import styles from "./FriendsOnline.module.css"
import { watchOnlineUsersFn } from "~/features/users/userApi"
import z from "zod"
import { mediaSrc } from "~/utils/mediaSrc"
import { UserListSkeleton } from "../../Skeletons/Skeletons"

export function UsersOnline() {
    const usersOnline = createMemo(() => watchOnlineUsersFn(), { ssrSource: "client" })
    return (
        <section class="card">
            <h2>Online</h2>
            <ul class={styles.list}>
                <Loading fallback={<UserListSkeleton />}>
                    <For each={usersOnline()} keyed={u => u.username}>
                        {user => <FriendStatus
                            handle={z.string().catch("Anon").parse(user().username)}
                            image={z.string().catch("users/anon.webp").parse(user().image)}
                            activity={z.string().catch("In Lobby").parse(user().title)}
                        />}
                    </For>
                </Loading>
            </ul>
        </section>
    )
}

type P = {
    handle: string
    image: string
    activity?: string
}

function FriendStatus(props: P) {
    return (
        <li class={styles.li}>
            <img
                class={[styles.avatar, styles.sm]}
                src={mediaSrc(props.image)}
                alt={props.handle}
            />
            <span> {props.handle} </span>
            <small> {props.activity} </small>
        </li>
    )
}