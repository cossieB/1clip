import type { RouteDefinition } from '@solidjs/router';
import { int } from '@solidjs/router';

export const route = {
    matchFilters: { postId: int }
} satisfies RouteDefinition;

export { PostId as default } from '~/features/posts/routes/posts[id]';
