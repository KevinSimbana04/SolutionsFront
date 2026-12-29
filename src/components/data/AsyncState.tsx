import { Button } from '@/components/ui';

interface AsyncStateProps {
    state: 'loading' | 'error' | 'empty';
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
    className?: string;
}

export default function AsyncState({
    state,
    message,
    onRetry,
    retryLabel = 'Reintentar',
    className = 'py-8',
}: AsyncStateProps) {
    const textTone = state === 'error' ? 'text-red-600' : 'text-gray-500';

    return (
        <div className={`text-center ${className}`}>
            <p className={`text-main ${textTone}`}>{message}</p>
            {state === 'error' && onRetry && (
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={onRetry}
                    className="mt-4"
                >
                    {retryLabel}
                </Button>
            )}
        </div>
    );
}
