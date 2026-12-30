import type { RouteDefinition } from '@solidjs/router';
import { int } from '@solidjs/router';

export const route = {
    matchFilters: { actorId: int }
} satisfies RouteDefinition;

export { AdminActorRoute as default } from '~/features/actors/routes/admin.actor[id]';
