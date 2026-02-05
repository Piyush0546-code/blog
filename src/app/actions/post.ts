'use server';

import fs from 'fs';
import path from 'path';

import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export async function createPost(prevState: any, formData: FormData) {
    const session = await getSession();

    if (!session) {
        return { error: 'You must be logged in to create a post' };
    }

    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const image = formData.get('image') as File;

    if (!title || !content) {
        return { error: 'Title and content are required' };
    }

    let imageUrl = null;

    if (image && image.size > 0) {
        try {
            const buffer = Buffer.from(await image.arrayBuffer());
            const filename = Date.now() + '_' + image.name.replace(/\s/g, '_');
            const uploadDir = path.join(process.cwd(), 'public', 'uploads');

            // Ensure directory exists
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const filepath = path.join(uploadDir, filename);
            fs.writeFileSync(filepath, buffer);
            imageUrl = `/uploads/${filename}`;
        } catch (error) {
            console.error('Image upload failed:', error);
            return { error: 'Image upload failed' };
        }
    }

    // ... existing createPost implementation ...
    try {
        await pool.query(
            'INSERT INTO posts (title, content, author_id, image_url) VALUES ($1, $2, $3, $4)',
            [title, content, session.user.id, imageUrl]
        );
    } catch (err) {
        console.error('Create post error:', err);
        return { error: 'Failed to create post' };
    }

    redirect('/');
}

export async function toggleLike(postId: number) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    try {
        const existingLike = await pool.query(
            'SELECT * FROM likes WHERE user_id = $1 AND post_id = $2',
            [session.user.id, postId]
        );

        if (existingLike.rows.length > 0) {
            await pool.query('DELETE FROM likes WHERE user_id = $1 AND post_id = $2', [session.user.id, postId]);
            return { liked: false };
        } else {
            await pool.query('INSERT INTO likes (user_id, post_id) VALUES ($1, $2)', [session.user.id, postId]);
            return { liked: true };
        }
    } catch (err) {
        console.error('Toggle like error:', err);
        return { error: 'Failed' };
    }
}

export async function repost(postId: number) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    try {
        const existingRepost = await pool.query(
            'SELECT * FROM reposts WHERE user_id = $1 AND post_id = $2',
            [session.user.id, postId]
        );

        if (existingRepost.rows.length > 0) {
            await pool.query('DELETE FROM reposts WHERE user_id = $1 AND post_id = $2', [session.user.id, postId]);
            return { reposted: false };
        } else {
            await pool.query('INSERT INTO reposts (user_id, post_id) VALUES ($1, $2)', [session.user.id, postId]);
            return { reposted: true };
        }
    } catch (err) {
        console.error('Repost error:', err);
        return { error: 'Failed' };
    }
}

export async function addComment(postId: number, formData: FormData) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    const content = formData.get('content') as string;
    if (!content) return { error: 'Content required' };

    try {
        await pool.query(
            'INSERT INTO comments (user_id, post_id, content) VALUES ($1, $2, $3)',
            [session.user.id, postId, content]
        );
        return { success: true };
    } catch (err) {
        console.error('Add comment error:', err);
        return { error: 'Failed' };
    }
}
