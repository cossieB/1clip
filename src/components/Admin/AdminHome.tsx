import { For } from "solid-js"
import { AdminPage } from "./AdminPage"
import styles from "./AdminHome.module.css"

const TASKS = [
    { href: "/admin/games/add", title: "Add a game", text: "Start from a Steam ID and add the YouTube trailer." },
    { href: "/admin/companies/add", title: "Add a company", text: "Developers and publishers. Add these before their games." },
    { href: "/admin/platforms/add", title: "Add a platform", text: "Consoles and operating systems that games run on." },
    { href: "/admin/actors/add", title: "Add an actor", text: "Voice and performance credits for game characters." },
]

export function AdminHome() {
    return (
        <AdminPage title="Admin">
            <ul class={styles.tasks}>
                <For each={TASKS}>
                    {task => (
                        <li>
                            <a href={task.href}>
                                <strong>{task.title}</strong>
                                <span>{task.text}</span>
                            </a>
                        </li>
                    )}
                </For>
            </ul>
        </AdminPage>
    )
}
