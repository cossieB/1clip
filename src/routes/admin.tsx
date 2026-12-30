import type { RouteDefinition } from '@solidjs/router';
import { clientOnly } from '@solidjs/web';
import { ensureAdminOrRedirect } from '~/features/auth/authApi';

export const route = {
    preload: () => void ensureAdminOrRedirect()
} satisfies RouteDefinition;

export default clientOnly(() => import('~/components/layouts/AdminLayout'));
