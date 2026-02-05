'use client';

import { useActionState } from 'react';
import { createPost } from '@/app/actions/post';
import Input from '@/components/Input';
import Button from '@/components/Button';
import styles from './page.module.css';

const initialState = {
    error: '',
};

export default function CreatePost() {
    const [state, action, isPending] = useActionState(createPost, initialState);

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Create New Post</h1>

            <form action={action} className={styles.form}>
                {state?.error && <p className={styles.error}>{state.error}</p>}

                <Input
                    label="Post Title"
                    name="title"
                    placeholder="Enter a catchy title..."
                    required
                />

                <div className={styles.inputContainer} style={{ marginBottom: '1.5rem' }}>
                    <label className={styles.label}>Post Images</label>
                    <input
                        type="file"
                        name="images"
                        accept="image/*"
                        multiple
                        className={styles.fileInput}
                        style={{ display: 'block', marginTop: '0.5rem' }}
                    />
                </div>

                <div className={styles.textareaContainer}>
                    <label className={styles.label}>Content</label>
                    <textarea
                        name="content"
                        className={styles.textarea}
                        placeholder="Write your story here..."
                        required
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ width: '200px' }}>
                        <Button type="submit" isLoading={isPending}>
                            Publish Post
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}
