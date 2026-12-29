import { useEffect, useId, type ReactNode } from 'react';
import { LuX } from 'react-icons/lu';

type ModalSize = 'md' | 'lg' | '2xl' | '3xl';

interface ModalProps {
    title: string;
    description?: string;
    onClose: () => void;
    size?: ModalSize;
    children: ReactNode;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
};

export default function Modal({
    title,
    description,
    onClose,
    size = '2xl',
    children,
}: ModalProps) {
    const titleId = useId();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={`my-auto max-h-[90vh] w-full ${SIZE_CLASSES[size]} overflow-y-auto rounded-xl bg-white shadow-xl`}
            >
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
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
                        aria-label="Cerrar"
                        className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-dark cursor-pointer"
                    >
                        <LuX className="h-5 w-5" />
                    </button>
                </div>
                {children}
            </section>
        </div>
    );
}
