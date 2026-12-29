import type { ComponentPropsWithRef } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ComponentPropsWithRef<'button'> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary:
        'bg-primary text-white shadow-sm hover:bg-primary-hover disabled:bg-gray-400',
    secondary:
        'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-60',
    danger:
        'bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:bg-gray-400',
    ghost:
        'text-gray-600 hover:bg-gray-100 hover:text-dark disabled:opacity-40',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'px-4 py-2 text-main',
    md: 'px-4 py-2.5 text-main',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    type = 'button',
    className = '',
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
            {...props}
        />
    );
}
