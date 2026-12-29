import type { ComponentPropsWithRef } from 'react';

type InputVariant = 'default' | 'underline';

interface InputProps extends ComponentPropsWithRef<'input'> {
    variant?: InputVariant;
    hasError?: boolean;
}

export default function Input({
    variant = 'default',
    hasError = false,
    readOnly = false,
    className = '',
    ...props
}: InputProps) {
    const baseClasses =
        variant === 'underline'
            ? `w-full border-b border-gray-300 py-2 text-main transition-colors focus:outline-none ${
                  readOnly
                      ? 'cursor-not-allowed rounded-t bg-gray-50 px-2 text-gray-500'
                      : `bg-transparent text-dark placeholder:text-gray-400 ${
                            hasError ? 'border-red-500 focus:border-red-500' : 'focus:border-primary'
                        }`
              }`
            : `w-full rounded-md border px-3 py-2 text-main focus:outline-none ${
                  readOnly
                      ? 'cursor-not-allowed border-gray-300 bg-gray-100 text-gray-500'
                      : hasError
                          ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                          : 'border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary'
              } disabled:cursor-not-allowed disabled:bg-gray-100`;

    return (
        <input
            readOnly={readOnly}
            aria-invalid={hasError || props['aria-invalid']}
            className={`${baseClasses} ${className}`}
            {...props}
        />
    );
}
