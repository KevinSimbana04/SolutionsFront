import {
    LuLoaderCircle,
    LuRefreshCw,
    LuTriangleAlert,
} from "react-icons/lu";
import { useStatistics } from "../hooks/useStatistics";
import FinancialStatisticsSection from "./FinancialStatisticsSection";
import OperationalStatisticsSection from "./OperationalStatisticsSection";
import StatisticsFilters from "./StatisticsFilters";

interface StatisticsDashboardProps {
    showFinancial?: boolean;
    showOperational?: boolean;
    title?: string;
    description?: string;
}

export default function StatisticsDashboard({
    showFinancial = true,
    showOperational = false,
    title = "Estadísticas",
    description = "Revisa el desempeño financiero y operativo del taller.",
}: StatisticsDashboardProps) {
    const {
        filters,
        data,
        isLoading,
        error,
        dateRangeError,
        applyFilters,
        reset,
        reload,
    } = useStatistics();

    return (
        <section className="space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="text-footer font-semibold uppercase tracking-wide text-primary">
                        Gestión administrativa
                    </p>
                    <h1 className="mt-1 text-h1 text-dark">{title}</h1>
                    <p className="mt-2 text-main text-gray-500">
                        {description}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <StatisticsFilters
                        filters={filters}
                        isLoading={isLoading}
                        dateRangeError={dateRangeError}
                        onApply={(nextFilters) =>
                            void applyFilters(nextFilters)
                        }
                        onReset={reset}
                    />
                    <button
                        type="button"
                        onClick={() => void reload()}
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-main font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <LuRefreshCw
                            className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                            aria-hidden="true"
                        />
                        Actualizar
                    </button>
                </div>
            </header>

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-main text-red-700"
                >
                    <LuTriangleAlert
                        className="mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                    />
                    <div className="flex-1">
                        <p>{error}</p>
                        <button
                            type="button"
                            onClick={() => void reload()}
                            className="mt-1 font-semibold underline"
                        >
                            Reintentar
                        </button>
                    </div>
                </div>
            )}

            {isLoading && !data ? (
                <div className="flex min-h-64 items-center justify-center text-gray-500">
                    <LuLoaderCircle
                        className="h-6 w-6 animate-spin text-primary"
                        aria-hidden="true"
                    />
                    <span className="ml-2 text-main">
                        Cargando estadísticas...
                    </span>
                </div>
            ) : data ? (
                <div className="space-y-6">
                    {showFinancial && (
                        <FinancialStatisticsSection report={data.financiero} />
                    )}
                    {showOperational && (
                        <OperationalStatisticsSection report={data.operativo} />
                    )}
                </div>
            ) : null}
        </section>
    );
}
