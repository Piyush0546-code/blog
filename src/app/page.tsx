import styles from './page.module.css';
import pool from '@/lib/db';
import PostCard from '@/components/PostCard';

import { getSession } from '@/lib/auth';

async function getPosts() {
  const session = await getSession();
  const currentUserId = session?.user?.id || 0;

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
      EXISTS(SELECT 1 FROM likes WHERE likes.post_id = posts.id AND likes.user_id = $1) as has_liked,
      EXISTS(SELECT 1 FROM reposts WHERE reposts.post_id = posts.id AND reposts.user_id = $1) as has_reposted
    FROM posts 
    JOIN users ON posts.author_id = users.id 
    WHERE posts.is_hidden = FALSE OR posts.author_id = $1
    ORDER BY posts.created_at DESC
  `, [currentUserId]);

  return { posts: result.rows, currentUserId };
}

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { posts, currentUserId } = await getPosts();

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <h1>Welcome to the Blog</h1>
        <p>Discover stories, thinking, and expertise from writers on any topic.</p>
      </div>

      <div className={styles.grid}>
        {posts.length > 0 ? (
          posts.map((post) => (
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
              isHidden={post.is_hidden}
              isOwner={currentUserId === post.author_id}
            />
          ))
        ) : (
          <div className={styles.empty}>
            <p>No posts yet. Be the first to write one!</p>
          </div>
        )}
      </div>
    </main>
  );
}
