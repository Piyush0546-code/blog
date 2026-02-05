'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import styles from './ImageGrid.module.css';

interface ImageGridProps {
    images: string[];
    title: string;
}

export default function ImageGrid({ images, title }: ImageGridProps) {
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    // Safety check just in case
    const safeImages = Array.isArray(images) ? images : [];

    if (safeImages.length === 0) return null;

    const count = safeImages.length;

    const openLightbox = (index: number) => {
        setLightboxIndex(index);
    };

    const closeLightbox = () => {
        setLightboxIndex(null);
    };

    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setLightboxIndex((prev) => (prev !== null && prev < safeImages.length - 1 ? prev + 1 : 0));
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : safeImages.length - 1));
    };

    // Render lightbox using portal
    const lightbox = lightboxIndex !== null ? (
        <div className={styles.lightbox} onClick={closeLightbox}>
            <button className={styles.closeBtn} onClick={closeLightbox}>×</button>
            <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
                <img src={safeImages[lightboxIndex]} alt={title} className={styles.lightboxImage} />
                <div className={styles.controls}>
                    <button onClick={prevImage} className={styles.navBtn}>‹</button>
                    <span className={styles.counter}>{lightboxIndex + 1} / {count}</span>
                    <button onClick={nextImage} className={styles.navBtn}>›</button>
                </div>
            </div>
        </div>
    ) : null;

    return (
        <>
            <div className={styles.gridContainer} data-count={count > 4 ? 'plus' : count}>
                {safeImages.slice(0, 4).map((img, index) => {
                    const showOverlay = count > 4 && index === 3;
                    const overlayCount = count - 3; // +X

                    return (
                        <div
                            key={index}
                            className={`${styles.imageWrapper} ${styles[`img${index}`]}`}
                            onClick={(e) => {
                                e.preventDefault();
                                openLightbox(index);
                            }}
                        >
                            <img src={img} alt={`${title} ${index + 1}`} className={styles.image} />
                            {showOverlay && (
                                <div className={styles.overlay}>
                                    <span>+{overlayCount}</span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {mounted && lightboxIndex !== null && createPortal(lightbox, document.body)}
        </>
    );
}
