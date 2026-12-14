import { useId, type FormEvent } from "react";

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    onSearch: (query: string) => void;
    placeholder?: string;
    label?: string;
    buttonLabel?: string;
    disabled?: boolean;
    className?: string;
}

export default function SearchBar({
    value,
    onChange,
    onSearch,
    placeholder = "Buscar",
    label = "Buscar",
    buttonLabel = "Buscar",
    disabled = false,
    className = "",
}: SearchBarProps) {
    const generatedId = useId();

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSearch(value.trim());
    };

    return (
        <form
            onSubmit={handleSubmit}
            className={`flex flex-wrap gap-3 ${className}`}
        >
            <label htmlFor={generatedId} className="sr-only">
                {label}
            </label>
            <input
                id={generatedId}
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                disabled={disabled}
                autoComplete="off"
                className="min-w-[220px] max-w-xl flex-1 rounded-md border border-gray-300 px-3 py-2 text-main focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:bg-gray-100"
            />
            <button
                type="submit"
                disabled={disabled}
                className="rounded-lg border border-gray-300 px-4 py-2 text-main text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {buttonLabel}
            </button>
        </form>
    );
}
