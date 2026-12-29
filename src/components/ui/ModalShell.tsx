import type { ReactNode } from 'react';
import Modal, { type ModalSize } from './Modal';

interface ModalShellProps {
    title: string;
    subtitle?: string;
    onClose: () => void;
    children: ReactNode;
    maxWidthClass?: string;
}

const WIDTH_TO_SIZE: Record<string, ModalSize> = {
    'max-w-md': 'md',
    'max-w-lg': 'lg',
    'max-w-xl': 'xl',
    'max-w-2xl': '2xl',
    'max-w-3xl': '3xl',
    'max-w-5xl': '5xl',
};

export default function ModalShell({
    title,
    subtitle,
    onClose,
    children,
    maxWidthClass = 'max-w-3xl',
}: ModalShellProps) {
    return (
        <Modal
            title={title}
            description={subtitle}
            onClose={onClose}
            size={WIDTH_TO_SIZE[maxWidthClass] ?? '3xl'}
            bodyClassName="p-6 sm:p-8"
        >
            {children}
        </Modal>
    );
}