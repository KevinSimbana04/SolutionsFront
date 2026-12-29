import type { ComponentPropsWithRef } from 'react';

interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
    hasError?: boolean;
}

export default function Textarea({
    hasError = false,
    readOnly = false,
    className = '',
    ...props
}: TextareaProps) {
    const stateClasses = readOnly
        ? 'cursor-not-allowed border-gray-300 bg-gray-100 text-gray-500'
        : hasError
            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
            : 'border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary';

    return (
        <textarea
            readOnly={readOnly}
            aria-invalid={hasError || props['aria-invalid']}
            className={`w-full rounded-md border px-3 py-2 text-main focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100 ${stateClasses} ${className}`}
            {...props}
        />
    );
}
