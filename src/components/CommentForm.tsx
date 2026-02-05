'use client';

import { useActionState } from 'react';
import { addComment } from '@/app/actions/post'; // Ensure this matches the export
import Button from '@/components/Button';
import styles from './CommentForm.module.css';

// Wrapper action to bind postId
async function addCommentWithId(postId: number, prevState: any, formData: FormData) {
    const result = await addComment(postId, formData);
    if (result?.success) {
        // We might want to reload the page or clear form
        window.location.reload();
        return { success: true };
    }
    return result;
}

export default function CommentForm({ postId }: { postId: number }) {
    const addCommentBound = addCommentWithId.bind(null, postId);
    const [state, action, isPending] = useActionState(addCommentBound, { error: '' });

    return (
        <form action={action} className={styles.form}>
            <textarea
                name="content"
                placeholder="Write a comment..."
                className={styles.textarea}
                required
            />
            <div className={styles.buttonContainer}>
                <Button type="submit" isLoading={isPending}>
                    Post Comment
                </Button>
            </div>
            {state?.error && <p className={styles.error}>{state.error}</p>}
        </form>
    );
}
