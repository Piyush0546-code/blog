import { getSession } from '@/lib/auth';
import pool from '@/lib/db'; // Correct import path
import { redirect } from 'next/navigation';
import SettingsForm from './SettingsForm';
import styles from './page.module.css';

async function getUser(id: number) {
    const result = await pool.query('SELECT name, bio, avatar_url, is_private FROM users WHERE id = $1', [id]);
    return result.rows[0];
}

export default async function SettingsPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const user = await getUser(session.user.id);

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Account Settings</h1>
            <SettingsForm user={user} />
        </div>
    );
}
