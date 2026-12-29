import { Button } from '@/components/ui';

interface TablePaginationProps {
    totalElements?: number;
    itemLabel?: string;
    page: number;
    totalPages: number;
    isLast: boolean;
    disabled?: boolean;
    onPrevious: () => void;
    onNext: () => void;
}

export default function TablePagination({
    totalElements,
    itemLabel = 'registros',
    page,
    totalPages,
    isLast,
    disabled = false,
    onPrevious,
    onNext,
}: TablePaginationProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4 text-main text-gray-600">
            <span>
                {totalElements !== undefined ? `${totalElements} ${itemLabel} en total` : ''}
            </span>
            <div className="flex items-center gap-3">
                <span>
                    Página {page + 1} de {Math.max(totalPages, 1)}
                </span>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={onPrevious}
                    disabled={disabled || page === 0}
                    className="px-3 py-1.5"
                >
                    Anterior
                </Button>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={onNext}
                    disabled={disabled || isLast}
                    className="px-3 py-1.5"
                >
                    Siguiente
                </Button>
            </div>
        </div>
    );
}
