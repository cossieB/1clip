import type { RouteDefinition } from '@solidjs/router';
import z from 'zod';

export const route = {
    search: z.object({
        q: z.string().catch(""),
        type: z.enum(["posts", "games", "squads"]),
        page: z.string(),
    })
} satisfies RouteDefinition;

export { default } from '~/features/search/routes/search';
