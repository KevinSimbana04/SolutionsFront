import { useState, type FormEvent } from "react";
import { LuFilter, LuSearch } from "react-icons/lu";
import ModalShell from "@/components/ui/ModalShell";
import type {
    StatisticsFilters,
    StatisticsPeriod,
} from "../types/statistics.types";

interface StatisticsFiltersProps {
    filters: StatisticsFilters;
    isLoading: boolean;
    dateRangeError: string | null;
    onApply: (filters: StatisticsFilters) => void;
    onReset: () => void;
}

const PERIOD_OPTIONS: Array<{
    value: StatisticsPeriod;
    label: string;
}> = [
    { value: "SEMANA", label: "Semana" },
    { value: "MES", label: "Mes" },
    { value: "TRIMESTRE", label: "Trimestre" },
    { value: "ANIO", label: "Año" },
];

export default function StatisticsFilters({
    filters,
    isLoading,
    dateRangeError,
    onApply,
    onReset,
}: StatisticsFiltersProps) {
    const [draft, setDraft] = useState<StatisticsFilters>(filters);
    const [isOpen, setIsOpen] = useState(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onApply(draft);
        setIsOpen(false);
    };

    const handleReset = () => {
        setDraft(INITIAL_FILTERS);
        onReset();
        setIsOpen(false);
    };

    return (
        <>
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={() => {
                        setDraft(filters);
                        setIsOpen(true);
                    }}
                    disabled={isLoading}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2 text-main font-semibold text-primary shadow-sm hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LuFilter className="h-4 w-4" aria-hidden="true" />
                    Filtrar
                </button>
            </div>

            {isOpen && (
                <ModalShell
                    title="Filtrar"
                    subtitle="Selecciona el periodo que deseas consultar."
                    onClose={() => setIsOpen(false)}
                    maxWidthClass="max-w-xl"
                >
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <fieldset>
                            <legend className="mb-2 text-main font-semibold text-gray-700">
                                Periodo rápido
                            </legend>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {PERIOD_OPTIONS.map((option) => {
                                    const isActive =
                                        draft.periodo === option.value &&
                                        !draft.fechaInicio;

                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            disabled={isLoading}
                                            aria-pressed={isActive}
                                            onClick={() =>
                                                setDraft({
                                                    periodo: option.value,
                                                })
                                            }
                                            className={`rounded-lg px-3 py-2 text-main font-semibold transition-colors ${
                                                isActive
                                                    ? "border border-primary bg-primary text-white"
                                                    : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                                            } disabled:cursor-not-allowed disabled:opacity-60`}
                                        >
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="statistics-fecha-inicio"
                                    className="mb-1 block text-footer font-semibold text-gray-600"
                                >
                                    Fecha inicial
                                </label>
                                <input
                                    id="statistics-fecha-inicio"
                                    type="date"
                                    value={draft.fechaInicio ?? ""}
                                    onChange={(event) =>
                                        setDraft((current) => ({
                                            ...current,
                                            periodo: undefined,
                                            fechaInicio:
                                                event.target.value || undefined,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-main outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="statistics-fecha-fin"
                                    className="mb-1 block text-footer font-semibold text-gray-600"
                                >
                                    Fecha final
                                </label>
                                <input
                                    id="statistics-fecha-fin"
                                    type="date"
                                    value={draft.fechaFin ?? ""}
                                    onChange={(event) =>
                                        setDraft((current) => ({
                                            ...current,
                                            periodo: undefined,
                                            fechaFin:
                                                event.target.value || undefined,
                                        }))
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-main outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                                />
                            </div>
                        </div>

                        {dateRangeError && (
                            <p
                                role="alert"
                                className="text-footer font-medium text-red-600"
                            >
                                {dateRangeError}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={handleReset}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-main font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Borrar
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <LuSearch
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Consultar
                            </button>
                        </div>
                    </form>
                </ModalShell>
            )}
        </>
    );
}

const INITIAL_FILTERS: StatisticsFilters = { periodo: "MES" };
