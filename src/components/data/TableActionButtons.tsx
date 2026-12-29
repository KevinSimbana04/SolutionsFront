import { LuEye, LuPencil, LuUserX } from 'react-icons/lu';

interface TableActionButtonsProps {
    entityLabel: string;
    onView?: () => void;
    viewTitle?: string;
    onEdit?: () => void;
    showEdit?: boolean;
    editTitle?: string;
    onDeactivate?: () => void;
    deactivateDisabled?: boolean;
    deactivateTitle?: string;
}

export default function TableActionButtons({
    entityLabel,
    onView,
    viewTitle = 'Ver detalle',
    onEdit,
    showEdit = true,
    editTitle = 'Editar',
    onDeactivate,
    deactivateDisabled = false,
    deactivateTitle = 'Desactivar',
}: TableActionButtonsProps) {
    return (
        <div className="flex justify-end gap-1">
            {onView && (
                <button
                    type="button"
                    onClick={onView}
                    title={viewTitle}
                    aria-label={`${viewTitle}: ${entityLabel}`}
                    className="rounded-md p-2 text-gray-600 transition-colors hover:bg-blue-50 hover:text-primary cursor-pointer"
                >
                    <LuEye className="h-4 w-4" />
                </button>
            )}
            {onEdit && showEdit && (
                <button
                    type="button"
                    onClick={onEdit}
                    title={editTitle}
                    aria-label={`${editTitle}: ${entityLabel}`}
                    className="rounded-md p-2 text-gray-600 transition-colors hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                >
                    <LuPencil className="h-4 w-4" />
                </button>
            )}
            {onDeactivate && (
                <button
                    type="button"
                    onClick={onDeactivate}
                    title={deactivateTitle}
                    aria-label={`${deactivateTitle}: ${entityLabel}`}
                    disabled={deactivateDisabled}
                    className="rounded-md p-2 text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <LuUserX className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
