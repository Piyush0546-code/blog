'use client';

import { useOptimistic, useState } from 'react';
import { toggleLike, repost } from '@/app/actions/post'; // Make sure this path is correct
import styles from './SocialButtons.module.css';

interface SocialButtonsProps {
    postId: number;
    initialLikes: number;
    initialReposts: number;
    initialComments: number;
    initialHasLiked: boolean;
    initialHasReposted: boolean;
}

export default function SocialButtons({
    postId,
    initialLikes,
    initialReposts,
    initialComments,
    initialHasLiked,
    initialHasReposted
}: SocialButtonsProps) {
    const [likes, setLikes] = useState(initialLikes);
    const [hasLiked, setHasLiked] = useState(initialHasLiked);
    const [reposts, setReposts] = useState(initialReposts);
    const [hasReposted, setHasReposted] = useState(initialHasReposted);

    const handleLike = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent Link navigation
        e.stopPropagation();

        const newHasLiked = !hasLiked;
        setHasLiked(newHasLiked);
        setLikes(prev => newHasLiked ? prev + 1 : prev - 1);

        const result = await toggleLike(postId);
        if (result.error) {
            // Revert on error
            setHasLiked(!newHasLiked);
            setLikes(prev => !newHasLiked ? prev + 1 : prev - 1);
        }
    };

    const handleRepost = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const newHasReposted = !hasReposted;
        setHasReposted(newHasReposted);
        setReposts(prev => newHasReposted ? prev + 1 : prev - 1);

        const result = await repost(postId);
        if (result.error) {
            setHasReposted(!newHasReposted);
            setReposts(prev => !newHasReposted ? prev + 1 : prev - 1);
        }
    };

    return (
        <div className={styles.container}>
            <button
                onClick={handleLike}
                className={`${styles.button} ${hasLiked ? styles.active : ''}`}
            >
                <span>{hasLiked ? '❤️' : '🤍'}</span>
                <span>{likes}</span>
            </button>
            <button className={styles.button}>
                <span>💬</span>
                <span>{initialComments}</span>
            </button>
            <button
                onClick={handleRepost}
                className={`${styles.button} ${hasReposted ? styles.active : ''}`}
            >
                <span>{hasReposted ? '🔁' : 'Rg'}</span>
                <span>{reposts}</span>
            </button>
        </div>
    );
}
