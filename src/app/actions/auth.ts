'use server';

import pool from '@/lib/db';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';

export async function signup(prevState: any, formData: FormData) {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!name || !email || !password) {
        return { error: 'All fields are required' };
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
            [name, email, hashedPassword]
        );

        const user = { id: result.rows[0].id, name, email };

        // Create session
        const session = await encrypt({ user });
        (await cookies()).set('session', session, { httpOnly: true, secure: true });

    } catch (err: any) {
        if (err.message.includes('unique constraint') || err.code === '23505') {
            return { error: 'Email already exists' };
        }
        console.error('Signup error:', err); // Log the error for debugging
        return { error: 'Something went wrong' };
    }

    redirect('/');
}

export async function login(prevState: any, formData: FormData) {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
        return { error: 'All fields are required' };
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return { error: 'Invalid email or password' };
    }

    const session = await encrypt({ user: { id: user.id, name: user.name, email: user.email } });
    (await cookies()).set('session', session, { httpOnly: true, secure: true });

    redirect('/');
}
