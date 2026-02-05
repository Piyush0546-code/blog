'use client';

import { useState } from 'react';
import { toggleFollow } from '@/app/actions/follow';
import Button from '@/components/Button';

interface FollowButtonProps {
    targetUserId: number;
    initialIsFollowing: boolean;
}

export default function FollowButton({ targetUserId, initialIsFollowing }: FollowButtonProps) {
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing || false);
    const [isLoading, setIsLoading] = useState(false);

    const handleFollow = async () => {
        setIsLoading(true);
        const result = await toggleFollow(targetUserId);
        setIsLoading(false);

        if (result && typeof result.following === 'boolean') {
            setIsFollowing(result.following);
        }
    };

    return (
        <Button
            onClick={handleFollow}
            isLoading={isLoading}
            variant={isFollowing ? 'secondary' : 'primary'}
        >
            {isFollowing ? 'Unfollow' : 'Follow'}
        </Button>
    );
}
