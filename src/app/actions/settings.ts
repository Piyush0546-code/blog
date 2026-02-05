'use server';

import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import fs from 'fs';
import path from 'path';

export async function updateProfile(prevState: any, formData: FormData) {
    const session = await getSession();
    if (!session) return { error: 'Unauthorized' };

    const name = formData.get('name') as string;
    const bio = formData.get('bio') as string;
    const isPrivate = formData.get('is_private') === 'on';
    const avatar = formData.get('avatar') as File;

    if (!name) return { error: 'Name is required' };

    let avatarUrl = null;

    if (avatar && avatar.size > 0) {
        try {
            const buffer = Buffer.from(await avatar.arrayBuffer());
            const filename = Date.now() + '_avatar_' + avatar.name.replace(/\s/g, '_');
            const uploadDir = path.join(process.cwd(), 'public', 'uploads');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const filepath = path.join(uploadDir, filename);
            fs.writeFileSync(filepath, buffer);
            avatarUrl = `/uploads/${filename}`;
        } catch (error) {
            console.error('Avatar upload failed:', error);
            return { error: 'Avatar upload failed' };
        }
    }

    try {
        if (avatarUrl) {
            await pool.query(
                `UPDATE users SET name = $1, bio = $2, is_private = $3, avatar_url = $4 WHERE id = $5`,
                [name, bio, isPrivate, avatarUrl, session.user.id]
            );
        } else {
            await pool.query(
                `UPDATE users SET name = $1, bio = $2, is_private = $3 WHERE id = $4`,
                [name, bio, isPrivate, session.user.id]
            );
        }
    } catch (err) {
        console.error('Update profile error:', err);
        return { error: 'Failed to update profile' };
    }

    redirect(`/profile/${session.user.id}`);
}
