import type { RouteDefinition } from '@solidjs/router';
import { int } from '@solidjs/router';

export const route = {
    matchFilters: { squadId: int }
} satisfies RouteDefinition;

export { SquadIdRoute as default } from '~/features/squads/routes/squad[id]';
