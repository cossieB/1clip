import type { RouteDefinition } from '@solidjs/router';
import z from 'zod';

export const route = {
    search: z.object({
        tag: z.string().optional(),
        gameId: z.string().optional()
    }).optional()
} satisfies RouteDefinition;

export { PostsPage as default } from '~/features/posts/routes/posts';
