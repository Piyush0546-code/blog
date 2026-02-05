'use server';

import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function togglePostVisibility(postId: number) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    try {
        // Verify ownership
        const postResult = await pool.query('SELECT author_id, is_hidden FROM posts WHERE id = $1', [postId]);
        const post = postResult.rows[0];

        if (!post) return { error: 'Post not found' };
        if (post.author_id !== session.user.id) return { error: 'Forbidden' };

        const newVisibility = !post.is_hidden;

        await pool.query(
            'UPDATE posts SET is_hidden = $1 WHERE id = $2',
            [newVisibility, postId]
        );

        revalidatePath('/');
        revalidatePath(`/profile/${session.user.id}`);
        revalidatePath(`/p/${postId}`);

        return { isHidden: newVisibility };
    } catch (err) {
        console.error('Toggle visibility error:', err);
        return { error: 'Failed' };
    }
}
