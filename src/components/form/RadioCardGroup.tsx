import type { ComponentPropsWithRef } from 'react';

export interface RadioCardOption {
    value: string;
    label: string;
}

interface RadioCardGroupProps {
    legend: string;
    options: ReadonlyArray<RadioCardOption>;
    error?: string;
    disabled?: boolean;
    className?: string;
    inputProps?: Omit<ComponentPropsWithRef<'input'>, 'type' | 'value' | 'disabled' | 'className'>;
}

export default function RadioCardGroup({
    legend,
    options,
    error,
    disabled = false,
    className = '',
    inputProps,
}: RadioCardGroupProps) {
    return (
        <fieldset className={className}>
            <legend className="mb-2 text-label text-dark">{legend}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
                {options.map((option) => (
                    <label key={option.value} className="cursor-pointer">
                        <input
                            type="radio"
                            value={option.value}
                            aria-invalid={Boolean(error)}
                            disabled={disabled}
                            className="peer sr-only"
                            {...inputProps}
                        />
                        <span className="block rounded-lg border border-gray-300 p-3 text-main text-gray-700 transition-colors peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
                            {option.label}
                        </span>
                    </label>
                ))}
            </div>
            {error && (
                <span className="mt-1 block text-xs text-red-600" role="alert">
                    {error}
                </span>
            )}
        </fieldset>
    );
}
