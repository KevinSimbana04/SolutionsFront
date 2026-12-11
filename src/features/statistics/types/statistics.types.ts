export type StatisticsPeriod = "SEMANA" | "MES" | "TRIMESTRE" | "ANIO";

export interface StatisticsFilters {
    fechaInicio?: string;
    fechaFin?: string;
    periodo?: StatisticsPeriod;
}

export interface MonthlyIncomeItem {
    periodo: string;
    etiqueta: string;
    efectivo: number;
    transferencia: number;
    total: number;
}

export interface FinancialReport {
    totalRecaudado: number;
    totalCuentasPorCobrar: number;
    ingresosMensuales: MonthlyIncomeItem[];
}

export interface OrderStatusCount {
    estado: string;
    cantidad: number;
}

export interface TechnicianResolution {
    tecnicoId: number;
    nombreTecnico: string;
    ordenesResueltas: number;
    promedioDiasHabiles: number;
}

export interface EquipmentTypeCount {
    tipoEquipo: string;
    cantidad: number;
}

export interface OperationalReport {
    totalOrdenes: number;
    totalReparados: number;
    totalSinReparacion: number;
    tasaEquiposReparados: number;
    tasaSinReparacion: number;
    calificacionPromedio: number;
    totalResenas: number;
    ordenesPorEstado: OrderStatusCount[];
    tiemposPorTecnico: TechnicianResolution[];
    dispositivosMasIngresados: EquipmentTypeCount[];
}

export interface StatisticsDashboardResponse {
    fechaInicio: string;
    fechaFin: string;
    financiero: FinancialReport;
    operativo: OperationalReport;
}
