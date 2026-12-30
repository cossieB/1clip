import type { RouteDefinition } from '@solidjs/router';
import { ensureAuthOrRedirect } from '~/features/auth/authApi';

export const route = {
    preload: () => void ensureAuthOrRedirect()
} satisfies RouteDefinition;

export { NotificationsRoute as default } from '~/features/notifications/routes/notifications';
