'use client';

import { useActionState } from 'react';
import { login } from '@/app/actions/auth';
import Input from '@/components/Input';
import Button from '@/components/Button';
import GoogleButton from '@/components/GoogleButton';
import styles from './page.module.css';
import Link from 'next/link';

const initialState = {
    error: '',
};

export default function Login() {
    const [state, action, isPending] = useActionState(login, initialState);

    return (
        <div className={styles.container}>
            <form action={action} className={styles.card}>
                <h1 className={styles.title}>Welcome Back</h1>

                <GoogleButton />

                <div style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-muted)' }}>OR</div>

                {state?.error && <p className={styles.error}>{state.error}</p>}

                <Input
                    label="Email"
                    type="email"
                    name="email"
                    placeholder="john@example.com"
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    required
                />

                <Button type="submit" isLoading={isPending}>
                    Log In
                </Button>

                <Link href="/signup" className={styles.link}>
                    Don't have an account? Sign up
                </Link>
            </form>
        </div>
    );
}
