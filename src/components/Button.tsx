import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    isLoading?: boolean;
}

export default function Button({ children, variant = 'primary', isLoading, ...props }: ButtonProps) {
    return (
        <button
            className={`${styles.button} ${styles[variant]}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? 'Loading...' : children}
        </button>
    );
}
