import { useEffect, useId, type ReactNode } from 'react';
import { LuX } from 'react-icons/lu';

export type ModalSize = 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '5xl';

interface ModalProps {
    title: string;
    description?: string;
    onClose: () => void;
    size?: ModalSize;
    disableClose?: boolean;
    closeOnBackdrop?: boolean;
    bodyClassName?: string;
    children: ReactNode;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '5xl': 'max-w-5xl',
};

export default function Modal({
    title,
    description,
    onClose,
    size = '2xl',
    disableClose = false,
    closeOnBackdrop = true,
    bodyClassName,
    children,
}: ModalProps) {
    const titleId = useId();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !disableClose) onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [disableClose, onClose]);

    return (
        <div
            onClick={() => {
                if (closeOnBackdrop && !disableClose) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onClick={(event) => event.stopPropagation()}
                className={`my-auto max-h-[90vh] w-full ${SIZE_CLASSES[size]} overflow-y-auto rounded-xl bg-white shadow-xl`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
                    <div>
                        <h3 id={titleId} className="text-h2 text-dark">
                            {title}
                        </h3>
                        {description && (
                            <p className="mt-1 text-footer text-secondary">{description}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={disableClose}
                        aria-label="Cerrar"
                        className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-dark cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <LuX className="h-5 w-5" />
                    </button>
                </div>
                {bodyClassName ? <div className={bodyClassName}>{children}</div> : children}
            </section>
        </div>
    );
}
