import { Errored, Loading, ParentProps } from "solid-js"
import { AdminPage } from "./AdminPage"

export function AdminListPage(props: ParentProps<{ title: string, addHref: string, addLabel: string }>) {
    return (
        <AdminPage title={props.title} actions={<a class="button primary" href={props.addHref}>{props.addLabel}</a>}>
            <Errored fallback={(err) => <p role="alert">Couldn't load this list. {(err() as Error).message}</p>}>
                <Loading fallback={<p>Loading…</p>}>
                    {props.children}
                </Loading>
            </Errored>
        </AdminPage>
    )
}
