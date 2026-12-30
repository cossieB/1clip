import type { RouteDefinition } from '@solidjs/router';
import { int } from '@solidjs/router';

export const route = {
    matchFilters: { gameId: int }
} satisfies RouteDefinition;

export { AdminGameRoute as default } from '~/features/games/routes/admin.game[id]';
