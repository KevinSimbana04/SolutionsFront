interface AvatarProps {
    name?: string | null;
    title?: string;
    className?: string;
}

export default function Avatar({ name, title, className = '' }: AvatarProps) {
    const initial = name?.trim() ? name.trim().charAt(0).toUpperCase() : 'U';

    return (
        <div
            title={title ?? (name || 'Usuario')}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary ${className}`}
        >
            {initial}
        </div>
    );
}
