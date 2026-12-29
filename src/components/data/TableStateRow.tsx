import { Button } from '@/components/ui';

interface TableStateRowProps {
    colSpan: number;
    state: 'loading' | 'error' | 'empty';
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
}

export default function TableStateRow({
    colSpan,
    state,
    message,
    onRetry,
    retryLabel = 'Actualizar',
}: TableStateRowProps) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-6 py-10 text-center text-gray-500">
                {state === 'error' ? (
                    <>
                        <p>{message}</p>
                        {onRetry && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={onRetry}
                                className="mt-3"
                            >
                                {retryLabel}
                            </Button>
                        )}
                    </>
                ) : (
                    message
                )}
            </td>
        </tr>
    );
}
