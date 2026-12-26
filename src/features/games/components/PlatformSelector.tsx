import { createMemo, Loading } from "solid-js"
import { getPlatformsAdminFn } from "~/features/platforms/platformsApi"
import { CheckboxList } from "~/components/Forms/CheckboxList"

type Props = {
    value: number[]
    onChange: (platformIds: number[]) => void
}

export function PlatformSelector(props: Props) {
    const platforms = createMemo(() => getPlatformsAdminFn({}))

    return (
        <Loading fallback={<p>Loading platforms…</p>}>
            <CheckboxList
                label="Platforms"
                noun="platforms"
                items={platforms()}
                getKey={(platform) => platform.platformId}
                getLabel={(platform) => platform.name}
                value={props.value}
                onChange={props.onChange}
            />
        </Loading>
    )
}
