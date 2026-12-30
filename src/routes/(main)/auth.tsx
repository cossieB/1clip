import type { RouteDefinition } from '@solidjs/router';
import type { ParentProps } from 'solid-js';
import { ensureUnauthed } from '~/features/auth/authApi';

export const route = {
    preload: () => void ensureUnauthed()
} satisfies RouteDefinition;

export default function AuthLayout(props: ParentProps) {
    return <>{props.children}</>;
}
