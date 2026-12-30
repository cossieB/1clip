import type { RouteDefinition } from '@solidjs/router';
import { int } from '@solidjs/router';

export const route = {
    matchFilters: { platformId: int }
} satisfies RouteDefinition;

export { AdminPlatformRoute as default } from '~/features/platforms/routes/admin.platform[id]';
