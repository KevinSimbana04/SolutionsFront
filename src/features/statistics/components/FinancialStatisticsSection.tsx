import {
    LuCircleDollarSign,
    LuWallet,
} from "react-icons/lu";
import { formatCurrency } from "@/utils/date.utils";
import type { FinancialReport } from "../types/statistics.types";
import StatisticsMetricCard from "./StatisticsMetricCard";

interface FinancialStatisticsSectionProps {
    report: FinancialReport;
}

export default function FinancialStatisticsSection({
    report,
}: FinancialStatisticsSectionProps) {
    const maxMonthlyTotal = Math.max(
        0,
        ...report.ingresosMensuales.map((item) => item.total),
    );

    return (
        <section className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
                <StatisticsMetricCard
                    label="Total recaudado"
                    value={formatCurrency(report.totalRecaudado)}
                    description="Pagos activos recibidos"
                    icon={LuCircleDollarSign}
                />
                <StatisticsMetricCard
                    label="Cuentas por cobrar"
                    value={formatCurrency(report.totalCuentasPorCobrar)}
                    description="Saldos pendientes de presupuestos aprobados"
                    icon={LuWallet}
                    accent="bg-cyan-50 text-accent"
                />
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-5 py-4">
                    <h3 className="text-h3 text-dark">Ingresos mensuales</h3>
                </div>

                {report.ingresosMensuales.length === 0 ? (
                    <p className="px-5 py-10 text-center text-main text-gray-500">
                        No hay movimientos financieros en el periodo.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left">
                            <thead className="bg-gray-50 text-table uppercase text-gray-500">
                                <tr>
                                    <th className="px-5 py-3">Periodo</th>
                                    <th className="px-5 py-3">Efectivo</th>
                                    <th className="px-5 py-3">Transferencia</th>
                                    <th className="px-5 py-3">Total</th>
                                    <th className="px-5 py-3">Distribución</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-main">
                                {report.ingresosMensuales.map((item) => {
                                    const width =
                                        maxMonthlyTotal > 0
                                            ? (item.total / maxMonthlyTotal) *
                                              100
                                            : 0;

                                    return (
                                        <tr key={item.periodo}>
                                            <td className="px-5 py-4 font-medium text-dark">
                                                {item.etiqueta}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {formatCurrency(item.efectivo)}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {formatCurrency(
                                                    item.transferencia,
                                                )}
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-dark">
                                                {formatCurrency(item.total)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="h-2 w-40 overflow-hidden rounded-full bg-gray-100">
                                                    <div
                                                        className="h-full rounded-full bg-primary"
                                                        style={{
                                                            width: `${width}%`,
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
