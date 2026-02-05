import Link from 'next/link';
import { getSession, logout } from '@/lib/auth';
import styles from './Header.module.css';
import { redirect } from 'next/navigation';

export default async function Header() {
    const session = await getSession();

    async function handleLogout() {
        'use server';
        await logout();
        redirect('/login');
    }

    return (
        <header className={styles.header}>
            <Link href="/" className={styles.logo}>
                BlogApp
            </Link>

            <nav className={styles.nav}>
                {session ? (
                    <>
                        <Link href="/create" className={styles.createButton}>
                            Write Post
                        </Link>
                        <Link href="/settings" className={styles.navLink}>
                            Settings
                        </Link>
                        <Link href={`/profile/${session.user.id}`} className={styles.navLink}>
                            Hi, {session.user.name}
                        </Link>
                        <form action={handleLogout}>
                            <button className={styles.navLink} style={{ background: 'none', border: 'none', padding: 0 }}>
                                Logout
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <Link href="/login" className={styles.navLink}>
                            Log In
                        </Link>
                        <Link href="/signup" className={styles.navLink}>
                            Sign Up
                        </Link>
                    </>
                )}
            </nav>
        </header>
    );
}
