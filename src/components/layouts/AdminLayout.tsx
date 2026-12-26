import { createMemo, For, ParentProps } from "solid-js";
import { ensureAdminOrRedirect } from "~/features/auth/authApi";
import styles from "./AdminLayout.module.css"
import { Meta } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { Building2Icon, Gamepad2Icon, MicIcon, MonitorIcon, PlusIcon } from "@lucide/solid";

const SECTIONS = [
    { href: "/admin/games", label: "Games", single: "game", icon: Gamepad2Icon },
    { href: "/admin/companies", label: "Companies", single: "company", icon: Building2Icon },
    { href: "/admin/platforms", label: "Platforms", single: "platform", icon: MonitorIcon },
    { href: "/admin/actors", label: "Actors", single: "actor", icon: MicIcon },
]

export default function AdminLayout(props: ParentProps) {
    createMemo(() => ensureAdminOrRedirect(), {
        deferStream: true
    })

    return (
        <div class={styles.container}>
            <Meta name="robots" content="noindex" />
            <AdminNav />
            <main>
                {props.children}
            </main>
        </div>
    )
}

function AdminNav() {
    const location = useLocation()
    return (
        <nav class={styles.nav} aria-label="Admin">
            <a class={styles.brand} href="/admin">1Clip admin</a>
            <ul>
                <For each={SECTIONS}>
                    {section => (
                        <li class={{ [styles.current]: location.pathname.startsWith(section.href) }}>
                            <a class={styles.section} href={section.href}>
                                <section.icon size={18} />
                                {section.label}
                            </a>
                            <a
                                class={styles.add}
                                href={`${section.href}/add`}
                                aria-label={`Add ${section.single}`}
                                title={`Add ${section.single}`}
                            >
                                <PlusIcon size={16} />
                            </a>
                        </li>
                    )}
                </For>
            </ul>
            <a class={styles.exit} href="/">Back to the site</a>
        </nav>
    )
}
