import { useCallback, useEffect, useState } from "react";
import { extractErrorMessage } from "@/utils/error.utils";
import { statisticsService } from "../api/statistics.service";
import type {
    StatisticsDashboardResponse,
    StatisticsFilters,
    StatisticsPeriod,
} from "../types/statistics.types";

const INITIAL_FILTERS: StatisticsFilters = { periodo: "MES" };

export function useStatistics() {
    const [filters, setFilters] =
        useState<StatisticsFilters>(INITIAL_FILTERS);
    const [data, setData] =
        useState<StatisticsDashboardResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dateRangeError, setDateRangeError] = useState<string | null>(
        null,
    );

    const load = useCallback(async (nextFilters: StatisticsFilters) => {
        const hasStart = Boolean(nextFilters.fechaInicio);
        const hasEnd = Boolean(nextFilters.fechaFin);

        if (hasStart !== hasEnd) {
            setDateRangeError(
                "Selecciona tanto la fecha inicial como la fecha final.",
            );
            return;
        }

        if (
            nextFilters.fechaInicio &&
            nextFilters.fechaFin &&
            nextFilters.fechaInicio > nextFilters.fechaFin
        ) {
            setDateRangeError(
                "La fecha inicial debe ser anterior o igual a la fecha final.",
            );
            return;
        }

        setDateRangeError(null);
        setIsLoading(true);
        setError(null);

        try {
            const response =
                await statisticsService.obtenerDashboard(nextFilters);
            setData(response);
        } catch (loadError) {
            setError(extractErrorMessage(loadError));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        statisticsService
            .obtenerDashboard(INITIAL_FILTERS)
            .then((response) => {
                if (active) setData(response);
            })
            .catch((loadError: unknown) => {
                if (active) {
                    setError(extractErrorMessage(loadError));
                }
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const applyFilters = useCallback(
        async (nextFilters: StatisticsFilters) => {
            setFilters(nextFilters);
            await load(nextFilters);
        },
        [load],
    );

    const setPeriod = useCallback(
        (periodo: StatisticsPeriod) => {
            const nextFilters: StatisticsFilters = { periodo };
            setFilters(nextFilters);
            void load(nextFilters);
        },
        [load],
    );

    const reset = useCallback(() => {
        setFilters(INITIAL_FILTERS);
        void load(INITIAL_FILTERS);
    }, [load]);

    return {
        filters,
        data,
        isLoading,
        error,
        dateRangeError,
        applyFilters,
        setPeriod,
        reset,
        reload: () => load(filters),
    };
}
