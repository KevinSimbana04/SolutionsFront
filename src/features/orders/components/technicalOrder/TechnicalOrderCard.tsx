import { OrderStatusBadge } from '@/components/ui';
import { formatearFecha } from '@/lib';
import type { OrdenResponse } from '../../types';

interface TechnicalOrderCardProps {
    orden: OrdenResponse;
    onSelect: (orden: OrdenResponse) => void;
    showEstimatedDate?: boolean;
}

export default function TechnicalOrderCard({
    orden,
    onSelect,
    showEstimatedDate = false,
}: TechnicalOrderCardProps) {
    return (
        <button
            type="button"
            onClick={() => onSelect(orden)}
            className="w-full rounded-lg border border-gray-200 p-4 text-left transition-colors hover:border-primary hover:bg-primary/5 cursor-pointer"
        >
            <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-dark">{orden.codigo}</span>
                <OrderStatusBadge estado={orden.estadoOrden} />
            </div>
            <p className="mt-2 text-main text-dark">{orden.equipoResumen}</p>
            <p className="mt-1 line-clamp-2 text-footer text-gray-600">
                {orden.fallaReportada || 'Sin falla reportada'}
            </p>
            {showEstimatedDate && (
                <p className="mt-2 text-footer text-gray-500">
                    Entrega estimada: {formatearFecha(orden.fechaEstimadaEntrega, 'Pendiente')}
                </p>
            )}
        </button>
    );
}
