export type PaymentMethod = "EFECTIVO" | "TRANSFERENCIA";
export type PaymentStatus = "PENDIENTE" | "PAGO_PARCIAL" | "PAGADO";
export type TransactionStatus = "ACTIVO" | "ANULADO";

export interface PaymentTransaction {
    pagoId: number;
    monto: number;
    metodoPago: PaymentMethod;
    referenciaBancaria?: string | null;
    comprobanteUrl?: string | null;
    observaciones?: string | null;
    estadoPago: TransactionStatus;
    fechaPago: string;
    fechaAnulacion?: string | null;
    motivoAnulacion?: string | null;
}

export interface OrderBalanceSummary {
    ordenId: number;
    codigoOrden: string;
    clienteNombreCompleto: string;
    equipoResumen: string;
    estadoOrden: string;
    totalPresupuestado: number;
    totalAbonado: number;
    saldoPendiente: number;
    estadoPago: PaymentStatus;
    fechaUltimoPago?: string | null;
    pagos: PaymentTransaction[];
}

export interface AdminPaymentsResponse {
    totalRecaudado: number;
    totalSaldosPendientes: number;
    cantidadOrdenesConDeuda: number;
    ordenes: OrderBalanceSummary[];
}

export interface RegisterPaymentRequest {
    monto: number;
    metodoPago: PaymentMethod;
    referenciaBancaria?: string;
    comprobanteUrl?: string;
    observaciones?: string;
}

export interface ClientAbono {
    pagoId: number;
    numeroRecibo?: string;
    fechaPago: string;
    metodoPago: PaymentMethod;
    referenciaBancaria?: string | null;
    monto: number;
}

export interface ClientPaymentState {
    ordenId: number;
    codigoOrden: string;
    equipoResumen: string;
    totalPresupuestado: number;
    totalAbonado: number;
    saldoPendiente: number;
    estadoPago: PaymentStatus;
    abonos: ClientAbono[];
}
