'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './PostCard.module.css';

interface PostCardProps {
    id: number;
    title: string;
    excerpt: string;
    author: string;
    date: string;
    imageUrls?: string[];
    // Legacy support (optional)
    imageUrl?: string | null;
    likes: number;
    comments: number;
    reposts: number;
    hasLiked: boolean;
    hasReposted: boolean;
    isHidden?: boolean;
    isOwner?: boolean;
}

import SocialButtons from './SocialButtons';
import HideButton from './HideButton';
import ImageGrid from './ImageGrid';

export default function PostCard({
    id, title, excerpt, author, date, imageUrl, imageUrls,
    likes, comments, reposts, hasLiked, hasReposted,
    isHidden = false, isOwner = false
}: PostCardProps) {
    const router = useRouter();

    // Normalize images: favor imageUrls, fallback to one-item array if imageUrl exists
    const images = imageUrls && imageUrls.length > 0 ? imageUrls : (imageUrl ? [imageUrl] : []);

    const handleCardClick = (e: React.MouseEvent) => {
        // Did the user select text? If so, don't navigate
        if (window.getSelection()?.toString().length) return;

        router.push(`/p/${id}`);
    };

    return (
        <div
            className={`${styles.card} ${isHidden ? styles.hiddenCard : ''}`}
            onClick={handleCardClick}
            style={{ cursor: 'pointer' }}
        >
            {isOwner && (
                <div
                    className={styles.hideButtonContainer}
                    onClick={(e) => e.stopPropagation()}
                >
                    <HideButton postId={id} initialIsHidden={isHidden} />
                </div>
            )}

            {images.length > 0 && (
                <div
                    className={styles.imageSection}
                    onClick={(e) => e.stopPropagation()} // Let ImageGrid handle its own clicks
                >
                    <ImageGrid images={images} title={title} />
                </div>
            )}

            <div className={styles.content}>
                <h2 className={styles.title}>
                    <Link
                        href={`/p/${id}`}
                        className={styles.titleLink}
                        onClick={(e) => e.stopPropagation()} // Prevent double navigation
                    >
                        {title}
                    </Link>
                </h2>
                <div className={styles.author}>
                    <span>By {author}</span>
                </div>
                <p className={styles.excerpt}>{excerpt}</p>

                <div onClick={(e) => e.stopPropagation()}>
                    <SocialButtons
                        postId={id}
                        initialLikes={likes}
                        initialReposts={reposts}
                        initialComments={comments}
                        initialHasLiked={hasLiked}
                        initialHasReposted={hasReposted}
                    />
                </div>

                <div className={styles.footer}>
                    {/* Just visual, the whole card is clickable */}
                    <span className={styles.readMore}>Read Article &rarr;</span>
                    <span className={styles.date}>
                        {new Date(date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                        })}
                    </span>
                </div>
            </div>
        </div>
    );
}
