import { DetailSection } from '@/components/data';
import { formatearFecha, formatearFechaHora, formatearMoneda } from '@/lib';
import type { PresupuestoResponse } from '../types';

interface BudgetSummaryProps {
    presupuesto: PresupuestoResponse;
}

export default function BudgetSummary({ presupuesto }: BudgetSummaryProps) {
    return (
        <div className="space-y-5">
            <DetailSection
                title="Resumen del presupuesto"
                items={[
                    { label: 'Equipo', value: presupuesto.equipoMarcaModelo },
                    {
                        label: 'Estado del presupuesto',
                        value: presupuesto.estadoPresupuesto.replaceAll('_', ' '),
                    },
                    {
                        label: 'Fecha límite de respuesta',
                        value: formatearFechaHora(presupuesto.fechaLimite),
                    },
                    {
                        label: 'Fecha estimada de entrega',
                        value: formatearFecha(presupuesto.fechaEstimadaEntrega, 'Pendiente'),
                    },
                ]}
            />

            <div>
                <h3 className="mb-2 text-h3 text-dark">Detalle de costos</h3>
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[420px] text-left text-main">
                        <thead className="bg-gray-50 text-table uppercase text-gray-500">
                            <tr>
                                <th className="px-4 py-3">Concepto</th>
                                <th className="px-4 py-3 text-right">Cantidad</th>
                                <th className="px-4 py-3 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            <tr>
                                <td className="px-4 py-3 text-dark">Mano de obra</td>
                                <td className="px-4 py-3 text-right">1</td>
                                <td className="px-4 py-3 text-right">
                                    {formatearMoneda(presupuesto.costoManoObra)}
                                </td>
                            </tr>
                            {presupuesto.detallesRepuesto.map((repuesto) => (
                                <tr key={repuesto.id}>
                                    <td className="px-4 py-3 text-dark">
                                        {repuesto.nombreRepuesto}
                                        <span className="block text-footer text-gray-500">
                                            {formatearMoneda(repuesto.costoUnitario)} por unidad
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">{repuesto.cantidad}</td>
                                    <td className="px-4 py-3 text-right">
                                        {formatearMoneda(repuesto.costoUnitario * repuesto.cantidad)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <dl className="ml-auto max-w-sm space-y-2 border-t border-gray-200 pt-4 text-main">
                <div className="flex justify-between gap-4">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd className="font-medium text-dark">
                        {formatearMoneda(presupuesto.subtotal)}
                    </dd>
                </div>
                <div className="flex justify-between gap-4">
                    <dt className="text-gray-600">IVA</dt>
                    <dd className="font-medium text-dark">
                        {formatearMoneda(presupuesto.valorIva)}
                    </dd>
                </div>
                <div className="flex justify-between gap-4 text-lg">
                    <dt className="font-semibold text-dark">Total</dt>
                    <dd className="font-bold text-primary">
                        {formatearMoneda(presupuesto.totalPagar)}
                    </dd>
                </div>
            </dl>

            {presupuesto.motivoRechazo && (
                <div className="rounded-lg bg-red-50 p-4 text-main text-red-700">
                    <span className="font-semibold">Motivo de rechazo: </span>
                    {presupuesto.motivoRechazo}
                </div>
            )}
        </div>
    );
}
