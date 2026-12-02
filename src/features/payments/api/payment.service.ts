import { apiClient } from "@/lib/axios";
import type {
    AdminPaymentsResponse,
    ClientPaymentState,
    OrderBalanceSummary,
    PaymentTransaction,
    RegisterPaymentRequest,
} from "../types";

export interface AdminPaymentFilters {
    fechaInicio?: string;
    fechaFin?: string;
    metodoPago?: "EFECTIVO" | "TRANSFERENCIA";
    estadoOrden?: string;
    estadoFinanciero?: "PENDIENTE" | "PAGO_PARCIAL" | "PAGADO";
    busqueda?: string;
}

export const paymentApi = {
    getAdminPayments: async (filters: AdminPaymentFilters) => {
        const response = await apiClient.get<AdminPaymentsResponse>("/pagos/admin", { params: filters });
        return response.data;
    },
    getOrderPayments: async (ordenId: number) => {
        const response = await apiClient.get<OrderBalanceSummary>(`/pagos/ordenes/${ordenId}`);
        return response.data;
    },
    registerPayment: async (ordenId: number, data: RegisterPaymentRequest) => {
        const response = await apiClient.post<PaymentTransaction>(`/pagos/ordenes/${ordenId}`, data);
        return response.data;
    },
    cancelPayment: async (pagoId: number, motivoAnulacion: string) => {
        const response = await apiClient.patch<PaymentTransaction>(`/pagos/${pagoId}/anular`, { motivoAnulacion });
        return response.data;
    },
    getClientPayments: async () => {
        const response = await apiClient.get<ClientPaymentState[]>("/pagos/cliente/mis-pagos");
        return response.data;
    },
    getClientOrderPayment: async (ordenId: number) => {
        const response = await apiClient.get<ClientPaymentState>(`/pagos/cliente/ordenes/${ordenId}`);
        return response.data;
    },
    downloadReceipt: async (pagoId: number) => {
        const response = await apiClient.get<Blob>(`/pagos/${pagoId}/comprobante`, { responseType: "blob" });
        const url = URL.createObjectURL(response.data);
        const link = document.createElement("a");
        link.href = url;
        link.download = `comprobante-pago-${pagoId}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    },
};
