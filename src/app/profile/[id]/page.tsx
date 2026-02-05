import pool from '@/lib/db';
import PostCard from '@/components/PostCard';
import styles from './page.module.css';

import { getSession } from '@/lib/auth';

interface ProfilePageProps {
    params: Promise<{ id: string }>;
}

async function getUser(id: string) {
    const result = await pool.query('SELECT id, name, email, bio, avatar_url, is_private, created_at FROM users WHERE id = $1', [id]);
    return result.rows[0];
}

async function getUserPosts(authorId: string, currentUserId: number) {
    const result = await pool.query(`
    SELECT 
      posts.id, 
      posts.title, 
      posts.content, 
      posts.image_urls,
      posts.created_at, 
      posts.author_id,
      posts.is_hidden,
      users.name as author_name,
      (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id) as like_count,
      (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id) as comment_count,
      (SELECT COUNT(*) FROM reposts WHERE reposts.post_id = posts.id) as repost_count,
      EXISTS(SELECT 1 FROM likes WHERE likes.post_id = posts.id AND likes.user_id = $2) as has_liked,
      EXISTS(SELECT 1 FROM reposts WHERE reposts.post_id = posts.id AND reposts.user_id = $2) as has_reposted
    FROM posts 
    JOIN users ON posts.author_id = users.id 
    WHERE posts.author_id = $1 AND (posts.is_hidden = FALSE OR posts.author_id = $2)
    ORDER BY posts.created_at DESC
  `, [authorId, currentUserId]);
    return result.rows;
}

export const dynamic = 'force-dynamic';

export default async function ProfilePage(props: ProfilePageProps) {
    const params = await props.params;
    const session = await getSession();
    const currentUserId = session?.user?.id || 0;

    const user = await getUser(params.id);

    // Privacy check
    let posts = [];
    let isHidden = false;

    if (user && user.is_private && user.id !== currentUserId) {
        isHidden = true;
    } else if (user) {
        posts = await getUserPosts(params.id, currentUserId);
    }

    if (!user) {
        return (
            <div className={styles.container}>
                <h1>User not found</h1>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.avatar}>
                    {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                    ) : (
                        user.name.charAt(0)
                    )}
                </div>
                <div className={styles.info}>
                    <h1>{user.name}</h1>
                    {user.bio && <p className={styles.bio}>{user.bio}</p>}
                    <p className={styles.joined}>Member since {new Date(user.created_at).toLocaleDateString()}</p>
                </div>
            </div>

            <h2 className={styles.sectionTitle}>Published Posts ({isHidden ? 'Private' : posts.length})</h2>

            <div className={styles.postsGrid}>
                {isHidden ? (
                    <div className={styles.privateMessage}>
                        <p>This account is private.</p>
                    </div>
                ) : posts.length > 0 ? (
                    posts.map((post: any) => (
                        <PostCard
                            key={post.id}
                            id={post.id}
                            title={post.title}
                            excerpt={post.content.substring(0, 150) + '...'}
                            author={post.author_name}
                            date={post.created_at}
                            imageUrls={post.image_urls}
                            likes={parseInt(post.like_count)}
                            comments={parseInt(post.comment_count)}
                            reposts={parseInt(post.repost_count)}
                            hasLiked={post.has_liked}
                            hasReposted={post.has_reposted}
                        />
                    ))
                ) : (
                    <p style={{ color: 'var(--text-muted)' }}>No posts yet.</p>
                )}
            </div>
        </div>
    );
}
