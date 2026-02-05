'use server';

import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function toggleFollow(targetUserId: number) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    if (session.user.id === targetUserId) {
        return { error: 'Cannot follow yourself' };
    }

    try {
        const existingFollow = await pool.query(
            'SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2',
            [session.user.id, targetUserId]
        );

        if (existingFollow.rows.length > 0) {
            await pool.query(
                'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2',
                [session.user.id, targetUserId]
            );
            revalidatePath(`/profile/${targetUserId}`);
            return { following: false };
        } else {
            await pool.query(
                'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)',
                [session.user.id, targetUserId]
            );
            revalidatePath(`/profile/${targetUserId}`);
            return { following: true };
        }
    } catch (err) {
        console.error('Toggle follow error:', err);
        return { error: 'Failed' };
    }
}
