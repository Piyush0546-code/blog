'use client';

import { useState } from 'react';
import { togglePostVisibility } from '@/app/actions/visibility';
import styles from './HideButton.module.css';

interface HideButtonProps {
    postId: number;
    initialIsHidden: boolean;
}

export default function HideButton({ postId, initialIsHidden }: HideButtonProps) {
    const [isHidden, setIsHidden] = useState(initialIsHidden || false);
    const [isLoading, setIsLoading] = useState(false);

    const handleToggle = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // Prevent card click

        if (!confirm(isHidden ? 'Unhide this post?' : 'Hide this post from others?')) return;

        setIsLoading(true);
        const result = await togglePostVisibility(postId);
        setIsLoading(false);

        if (result && typeof result.isHidden === 'boolean') {
            setIsHidden(result.isHidden);
        }
    };

    return (
        <button
            onClick={handleToggle}
            className={`${styles.button} ${isHidden ? styles.hiddenState : ''}`}
            disabled={isLoading}
        >
            {isLoading ? '...' : (isHidden ? '👁️ Unhide' : '🚫 Hide')}
        </button>
    );
}
