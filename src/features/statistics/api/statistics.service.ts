import { apiClient } from "@/lib/axios";
import type {
    StatisticsDashboardResponse,
    StatisticsFilters,
} from "../types/statistics.types";

export const statisticsService = {
    obtenerDashboard: async (
        filters: StatisticsFilters,
    ): Promise<StatisticsDashboardResponse> => {
        const response = await apiClient.get<StatisticsDashboardResponse>(
            "/estadisticas",
            { params: filters },
        );
        return response.data;
    },
};
