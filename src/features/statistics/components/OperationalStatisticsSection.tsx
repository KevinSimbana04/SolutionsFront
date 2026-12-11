import {
    LuClipboardCheck,
    LuCircleCheck,
    LuStar,
    LuWrench,
} from "react-icons/lu";
import { formatearEstado } from "@/features/orders/constants/orderStatus";
import type { OperationalReport } from "../types/statistics.types";
import StatisticsMetricCard from "./StatisticsMetricCard";

interface OperationalStatisticsSectionProps {
    report: OperationalReport;
}

export default function OperationalStatisticsSection({
    report,
}: OperationalStatisticsSectionProps) {
    return (
        <section className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatisticsMetricCard
                    label="Órdenes"
                    value={report.totalOrdenes}
                    description="Órdenes creadas en el periodo"
                    icon={LuClipboardCheck}
                />
                <StatisticsMetricCard
                    label="Reparados"
                    value={report.totalReparados}
                    description={`${report.tasaEquiposReparados.toFixed(2)}% del total`}
                    icon={LuCircleCheck}
                    accent="bg-green-50 text-green-700"
                />
                <StatisticsMetricCard
                    label="Sin reparación"
                    value={report.totalSinReparacion}
                    description={`${report.tasaSinReparacion.toFixed(2)}% del total`}
                    icon={LuWrench}
                    accent="bg-amber-50 text-amber-700"
                />
                <StatisticsMetricCard
                    label="Calificación"
                    value={report.calificacionPromedio.toFixed(2)}
                    description={`${report.totalResenas} reseñas`}
                    icon={LuStar}
                    accent="bg-yellow-50 text-yellow-700"
                />
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
                <DataTable
                    title="Órdenes por estado"
                    headers={["Estado", "Cantidad"]}
                    rows={report.ordenesPorEstado.map((item) => [
                        formatearEstado(item.estado),
                        String(item.cantidad),
                    ])}
                    emptyMessage="No hay estados operativos en el periodo."
                />
                <DataTable
                    title="Dispositivos más ingresados"
                    headers={["Tipo de equipo", "Cantidad"]}
                    rows={report.dispositivosMasIngresados.map((item) => [
                        formatearEstado(item.tipoEquipo),
                        String(item.cantidad),
                    ])}
                    emptyMessage="No hay dispositivos registrados."
                />
            </div>

            <DataTable
                title="Rendimiento por técnico"
                headers={[
                    "Técnico",
                    "Órdenes resueltas",
                    "Promedio días hábiles",
                ]}
                rows={report.tiemposPorTecnico.map((item) => [
                    item.nombreTecnico,
                    String(item.ordenesResueltas),
                    item.promedioDiasHabiles.toFixed(2),
                ])}
                emptyMessage="No hay reparaciones satisfactorias en el periodo."
            />
        </section>
    );
}

interface DataTableProps {
    title: string;
    headers: string[];
    rows: string[][];
    emptyMessage: string;
}

function DataTable({
    title,
    headers,
    rows,
    emptyMessage,
}: DataTableProps) {
    return (
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-5 py-4">
                <h3 className="text-h3 text-dark">{title}</h3>
            </div>
            {rows.length === 0 ? (
                <p className="px-5 py-10 text-center text-main text-gray-500">
                    {emptyMessage}
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-table uppercase text-gray-500">
                            <tr>
                                {headers.map((header) => (
                                    <th
                                        key={header}
                                        className="px-5 py-3"
                                    >
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-main">
                            {rows.map((row, rowIndex) => (
                                <tr key={`${title}-${rowIndex}`}>
                                    {row.map((cell, cellIndex) => (
                                        <td
                                            key={`${rowIndex}-${cellIndex}`}
                                            className={`px-5 py-4 ${
                                                cellIndex === 0
                                                    ? "font-medium text-dark"
                                                    : "text-gray-600"
                                            }`}
                                        >
                                            {cell}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
