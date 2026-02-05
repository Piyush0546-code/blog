'use client';

import { useActionState } from 'react';
import { signup } from '@/app/actions/auth';
import Input from '@/components/Input';
import Button from '@/components/Button';
import GoogleButton from '@/components/GoogleButton';
import styles from './page.module.css';
import Link from 'next/link';

const initialState = {
    error: '',
};

export default function Signup() {
    const [state, action, isPending] = useActionState(signup, initialState);

    return (
        <div className={styles.container}>
            <form action={action} className={styles.card}>
                <h1 className={styles.title}>Create Account</h1>

                <GoogleButton />

                <div style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-muted)' }}>OR</div>

                {state?.error && <p className={styles.error}>{state.error}</p>}

                <Input
                    label="Name"
                    name="name"
                    placeholder="John Doe"
                    required
                />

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
                    Sign Up
                </Button>

                <Link href="/login" className={styles.link}>
                    Already have an account? Log in
                </Link>
            </form>
        </div>
    );
}
