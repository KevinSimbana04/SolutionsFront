import type { ComponentPropsWithRef } from 'react';

interface SelectProps extends ComponentPropsWithRef<'select'> {
    hasError?: boolean;
}

export default function Select({
    hasError = false,
    className = '',
    ...props
}: SelectProps) {
    const borderClasses = hasError
        ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
        : 'border-gray-300 focus:border-primary focus:ring-primary';

    return (
        <select
            aria-invalid={hasError || props['aria-invalid']}
            className={`w-full rounded-md border bg-white px-3 py-2 text-main focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:bg-gray-100 ${borderClasses} ${className}`}
            {...props}
        />
    );
}
