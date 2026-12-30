import type { RouteDefinition } from '@solidjs/router';
import z from 'zod';

export const route = {
    search: z.object({
        redirect: z.string().optional()
    })
} satisfies RouteDefinition;

export { SigninRoute as default } from '~/features/auth/routes/signin';
