import type { RouteDefinition } from '@solidjs/router';
import { GetGamesSchema } from '~/features/games/utils/zod';

export const route = {
    search: GetGamesSchema
} satisfies RouteDefinition;

export { GamesRoute as default } from '~/features/games/routes/games';
