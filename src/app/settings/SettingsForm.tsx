'use client';

import { useActionState } from 'react';
import { updateProfile } from '@/app/actions/settings';
import Input from '@/components/Input';
import Button from '@/components/Button';
import styles from './page.module.css';

interface SettingsPageProps {
    user: any;
}

export default function SettingsForm({ user }: SettingsPageProps) {
    const [state, action, isPending] = useActionState(updateProfile, { error: '' });

    return (
        <form action={action} className={styles.form}>
            {state?.error && <p className={styles.error}>{state.error}</p>}

            <Input
                label="Display Name"
                name="name"
                defaultValue={user.name}
                required
            />

            <div className={styles.inputContainer}>
                <label className={styles.label}>Bio</label>
                <textarea
                    name="bio"
                    className={styles.textarea}
                    defaultValue={user.bio || ''}
                    placeholder="Tell us about yourself..."
                />
            </div>

            <div className={styles.inputContainer}>
                <label className={styles.label}>Avatar</label>
                {user.avatar_url && (
                    <img src={user.avatar_url} alt="Current Avatar" className={styles.currentAvatar} />
                )}
                <input
                    type="file"
                    name="avatar"
                    accept="image/*"
                    className={styles.fileInput}
                />
            </div>

            <div className={styles.checkboxContainer}>
                <label className={styles.checkboxLabel}>
                    <input
                        type="checkbox"
                        name="is_private"
                        defaultChecked={user.is_private}
                        className={styles.checkbox}
                    />
                    Private Profile (Hide posts from others)
                </label>
            </div>

            <div className={styles.buttonContainer}>
                <div style={{ width: '200px' }}>
                    <Button type="submit" isLoading={isPending}>
                        Save Changes
                    </Button>
                </div>
            </div>
        </form>
    );
}
