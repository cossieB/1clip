import type { RouteDefinition } from '@solidjs/router';
import z from 'zod';
import { SiteTitle } from '~/components/CustomSiteTitle';
import { ShowWhenAuthed } from '~/features/auth/components/ShowWhenAuthed';
import { DailyChallenges } from '~/features/challenges/components/DailyChallenges';
import { PostList } from '~/features/posts/components/PostList';
import { SquadList } from '~/features/squads/components/SquadList';

export const route = {
    search: z.object({
        dialog: z.enum(["signup", "signin", "reset"]).optional().catch(undefined),
        token: z.string()
    }).optional().catch(undefined)
} satisfies RouteDefinition;

export default function Home() {
    return (
        <div>
            <SiteTitle>Home</SiteTitle>
            <ShowWhenAuthed>
                <DailyChallenges />
            </ShowWhenAuthed>
            <SquadList />
            <PostList />
        </div>
    )
}
