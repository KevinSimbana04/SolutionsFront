import { apiClient } from "@/lib/axios";
import type { CreateReviewRequest, ReviewResponse } from "../types";

export const reviewApi = {
    getOrderReview: async (ordenId: number) => {
        const response = await apiClient.get<ReviewResponse>(`/ordenes/${ordenId}/resena`);
        return response.data;
    },
    createOrderReview: async (ordenId: number, data: CreateReviewRequest) => {
        const response = await apiClient.post<ReviewResponse>(`/ordenes/${ordenId}/resena`, data);
        return response.data;
    },
};
