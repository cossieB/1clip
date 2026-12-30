import type { RouteDefinition } from '@solidjs/router';
import z from 'zod';

export const route = {
    search: z.object({
        gameId: z.string().optional()
    }).optional()
} satisfies RouteDefinition;

export { SquadsPage as default } from '~/features/squads/routes/squads';
