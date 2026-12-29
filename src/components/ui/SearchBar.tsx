import { useId, type FormEvent } from "react";
import Button from "./Button";
import Input from "./Input";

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
            <Input
                id={generatedId}
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                disabled={disabled}
                autoComplete="off"
                className="min-w-[220px] max-w-xl flex-1"
            />
            <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={disabled}
                className="font-normal"
            >
                {buttonLabel}
            </Button>
        </form>
    );
}
