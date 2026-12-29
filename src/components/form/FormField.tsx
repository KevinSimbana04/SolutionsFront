import type { ReactNode } from 'react';

interface FormFieldProps {
    label: string;
    htmlFor?: string;
    error?: string;
    helperText?: string;
    className?: string;
    labelClassName?: string;
    children: ReactNode;
}

export default function FormField({
    label,
    htmlFor,
    error,
    helperText,
    className = '',
    labelClassName = '',
    children,
}: FormFieldProps) {
    return (
        <div className={className}>
            <label
                htmlFor={htmlFor}
                className={`mb-1 block text-label text-dark ${labelClassName}`}
            >
                {label}
            </label>
            {children}
            {error && (
                <span className="mt-1 block text-xs text-red-600" role="alert">
                    {error}
                </span>
            )}
            {helperText && (
                <span className="mt-1 block text-xs text-gray-500">
                    {helperText}
                </span>
            )}
        </div>
    );
}
