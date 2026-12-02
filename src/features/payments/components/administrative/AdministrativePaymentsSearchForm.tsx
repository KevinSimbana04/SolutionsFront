import { LuSearch } from "react-icons/lu";

interface AdministrativePaymentsSearchFormProps {
    search: string;
    onSearchChange: (value: string) => void;
    onSubmit: () => void;
}

export default function AdministrativePaymentsSearchForm({
    search,
    onSearchChange,
    onSubmit,
}: AdministrativePaymentsSearchFormProps) {
    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
            className="flex gap-2"
        >
            <label htmlFor="administrative-payment-search" className="sr-only">
                Buscar orden
            </label>
            <input
                id="administrative-payment-search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Buscar orden..."
                className="flex-1 rounded-md border border-gray-300 px-3 py-2"
            />
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg border px-4 py-2">
                <LuSearch className="h-4 w-4" aria-hidden="true" />
                Buscar
            </button>
        </form>
    );
}
