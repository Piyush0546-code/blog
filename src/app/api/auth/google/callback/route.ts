import { NextRequest, NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import pool from '@/lib/db';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code');

    if (!code) {
        return NextResponse.redirect(new URL('/login?error=Google auth failed', req.url));
    }

    try {
        const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback';
        const clientId = process.env.GOOGLE_CLIENT_ID;
        const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
            throw new Error('Google credentials missing');
        }

        const oAuth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
        const { tokens } = await oAuth2Client.getToken(code);
        oAuth2Client.setCredentials(tokens);

        const userInfoResponse = await oAuth2Client.request<any>({
            url: 'https://www.googleapis.com/oauth2/v3/userinfo',
        });

        const googleUser = userInfoResponse.data;

        // Check if user exists
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [googleUser.email]);
        let user = userResult.rows[0];

        if (!user) {
            // Create new user
            const insertResult = await pool.query(
                'INSERT INTO users (name, email, google_id) VALUES ($1, $2, $3) RETURNING id',
                [googleUser.name, googleUser.email, googleUser.sub]
            );
            user = { id: insertResult.rows[0].id, name: googleUser.name, email: googleUser.email };
        } else {
            // Update google_id if not present
            if (!user.google_id) {
                await pool.query('UPDATE users SET google_id = $1 WHERE id = $2', [googleUser.sub, user.id]);
            }
        }

        // Create session
        const session = await encrypt({ user: { id: user.id, name: user.name, email: user.email } });
        (await cookies()).set('session', session, { httpOnly: true, secure: true });

        return NextResponse.redirect(new URL('/', req.url));

    } catch (error) {
        console.error('Google auth error:', error);
        return NextResponse.redirect(new URL('/login?error=Authentication failed', req.url));
    }
}
