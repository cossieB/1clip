import type { RouteDefinition } from '@solidjs/router';
import z from 'zod';

export const route = {
    search: z.object({
        token: z.string().optional()
    })
} satisfies RouteDefinition;

export { ResetPasswordRoute as default } from '~/features/auth/routes/reset';
