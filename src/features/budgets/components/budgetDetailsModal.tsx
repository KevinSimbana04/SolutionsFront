import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { AsyncState } from '@/components/data';
import { Modal } from '@/components/ui';
import { getErrorMessage } from '@/lib';
import { presupuestoService } from '../api/budget.service';
import type { PresupuestoResponse } from '../types';
import BudgetSummary from './budgetSummary';

interface BudgetDetailsModalProps {
    ordenId: number;
    codigoOrden: string;
    onClose: () => void;
}

export default function BudgetDetailsModal({
    ordenId,
    codigoOrden,
    onClose,
}: BudgetDetailsModalProps) {
    const [presupuesto, setPresupuesto] = useState<PresupuestoResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCurrent = true;

        const cargarPresupuesto = async () => {
            setIsLoading(true);
            setLoadError(false);
            try {
                const data = await presupuestoService.consultarPresupuesto(ordenId);
                if (isCurrent) setPresupuesto(data);
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, 'No se pudo cargar el presupuesto.'));
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        void cargarPresupuesto();
        return () => {
            isCurrent = false;
        };
    }, [ordenId, reloadKey]);

    return (
        <Modal
            title="Presupuesto"
            description={`Orden ${codigoOrden}`}
            onClose={onClose}
            size="3xl"
            bodyClassName="px-6 py-5"
        >
            {isLoading ? (
                <AsyncState state="loading" message="Cargando presupuesto..." className="py-10" />
            ) : loadError || !presupuesto ? (
                <AsyncState
                    state="error"
                    message="No se pudo cargar el presupuesto de esta orden."
                    onRetry={() => setReloadKey((key) => key + 1)}
                />
            ) : (
                <BudgetSummary presupuesto={presupuesto} />
            )}
        </Modal>
    );
}
