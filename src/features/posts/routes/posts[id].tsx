import { useNavigate, useParams } from "@solidjs/router";
import { PostBlock } from "../components/PostBlock";
import { paths } from "~/router";
import { createMemo, Loading, Show } from "solid-js";
import { getPostFn } from "../postsApi";
import { NotFound } from "~/components/NotFound/NotFound";
import { CommentList } from "~/features/comments/components/CommentList";
import { PostSkeleton } from "~/components/Skeletons/Skeletons";
import { SiteTitle } from "~/components/CustomSiteTitle";

export function PostId() {
    const params = useParams(paths.posts)
    const post = createMemo(() => getPostFn(Number(params.postId)), { deferStream: true })
    const navigate = useNavigate()
    return (
        <Loading fallback={<PostSkeleton />}>
            <Show
                fallback={<NotFound />}
                when={post()}
            >
                {post => 
                    <div>
                        <SiteTitle> {post().title} </SiteTitle>
                        <PostBlock post={post()} onDelete={() => navigate(paths.posts())} />
                        <CommentList postId={Number(params.postId)} />
                    </div>
                }
            </Show>
        </Loading>
    )
}
