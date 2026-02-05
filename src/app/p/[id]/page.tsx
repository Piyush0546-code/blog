import pool from '@/lib/db';
import styles from './page.module.css';
import CommentForm from '@/components/CommentForm';

interface PostPageProps {
    params: Promise<{ id: string }>;
}

async function getPost(id: string) {
    const postResult = await pool.query(`
    SELECT posts.id, posts.title, posts.content, posts.image_urls, posts.created_at, users.name as author_name 
    FROM posts 
    JOIN users ON posts.author_id = users.id 
    WHERE posts.id = $1
  `, [id]);
    const post = postResult.rows[0];

    if (!post) return null;

    const commentsResult = await pool.query(`
    SELECT comments.id, comments.content, comments.created_at, users.name as author_name
    FROM comments
    JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = $1
    ORDER BY comments.created_at DESC
  `, [id]);

    return { ...post, comments: commentsResult.rows };
}

export const dynamic = 'force-dynamic';

import ImageGrid from '@/components/ImageGrid';

export default async function PostPage(props: PostPageProps) {
    const params = await props.params;
    const post = await getPost(params.id);

    if (!post) {
        return (
            <div className={styles.container}>
                <p className={styles.notFound}>Post not found</p>
            </div>
        );
    }

    return (
        <article className={styles.container}>
            {post.image_urls && post.image_urls.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                    <ImageGrid images={post.image_urls} title={post.title} />
                </div>
            )}
            <h1 className={styles.title}>{post.title}</h1>

            <div className={styles.meta}>
                <span className={styles.author}>By {post.author_name}</span>
                <time>{new Date(post.created_at).toLocaleDateString()}</time>
            </div>

            <div className={styles.content}>
                {post.content}
            </div>

            <div className={styles.commentsSection}>
                <h3>Comments ({post.comments.length})</h3>
                <CommentForm postId={post.id} />
                <div className={styles.commentsList}>
                    {post.comments.map((comment: any) => (
                        <div key={comment.id} className={styles.comment}>
                            <div className={styles.commentMeta}>
                                <strong>{comment.author_name}</strong>
                                <span>{new Date(comment.created_at).toLocaleDateString()}</span>
                            </div>
                            <p>{comment.content}</p>
                        </div>
                    ))}
                </div>
            </div>
        </article>
    );
}
