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
    // Normalize images: favor imageUrls, fallback to one-item array if imageUrl exists
    const images = imageUrls && imageUrls.length > 0 ? imageUrls : (imageUrl ? [imageUrl] : []);

    return (
        <Link href={`/p/${id}`} className={`${styles.card} ${isHidden ? styles.hiddenCard : ''}`}>
            {isOwner && (
                <div className={styles.hideButtonContainer}>
                    <HideButton postId={id} initialIsHidden={isHidden} />
                </div>
            )}

            {images.length > 0 && (
                <div className={styles.imageSection}>
                    <ImageGrid images={images} title={title} />
                </div>
            )}

            <div className={styles.content}>
                <h2 className={styles.title}>{title}</h2>
                <div className={styles.author}>
                    <span>By {author}</span>
                </div>
                <p className={styles.excerpt}>{excerpt}</p>
                <SocialButtons
                    postId={id}
                    initialLikes={likes}
                    initialReposts={reposts}
                    initialComments={comments}
                    initialHasLiked={hasLiked}
                    initialHasReposted={hasReposted}
                />
                <div className={styles.footer}>
                    <span className={styles.readMore}>Read Article &rarr;</span>
                    <span className={styles.date}>{new Date(date).toLocaleDateString()}</span>
                </div>
            </div>
        </Link>
    );
}
