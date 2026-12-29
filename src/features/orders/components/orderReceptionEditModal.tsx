import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';

import { AsyncState } from '@/components/data';
import { FormField } from '@/components/form';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { empleadoService } from '@/features/employee/api/employee.service';
import type { TecnicoDisponible } from '@/features/employee/types';
import { getErrorMessage, sanitizarTextoTecnico } from '@/lib';
import { ordenService } from '../api/order.service';
import type {
    ActualizarRecepcionOrdenRequest,
    DetalleOrdenResponse,
    OrdenResponse,
} from '../types';

interface OrderReceptionEditModalProps {
    orden: OrdenResponse;
    onClose: () => void;
    onSaved: () => void;
}

const textoRecepcionValido = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:()/#%+-]+$/;

export default function OrderReceptionEditModal({
    orden,
    onClose,
    onSaved,
}: OrderReceptionEditModalProps) {
    const [tecnicos, setTecnicos] = useState<TecnicoDisponible[]>([]);
    const [detalle, setDetalle] = useState<DetalleOrdenResponse | null>(null);
    const [tecnicoId, setTecnicoId] = useState(String(orden.tecnicoId));
    const [motivoReasignacion, setMotivoReasignacion] = useState('');
    const [fallaReportada, setFallaReportada] = useState(orden.fallaReportada);
    const [accesorios, setAccesorios] = useState('');
    const [valoresIniciales, setValoresIniciales] = useState<{
        fallaReportada: string;
        accesorios: string;
    } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        let isCurrent = true;

        const cargarDatos = async () => {
            try {
                const [detalleOrden, tecnicosDisponibles] = await Promise.all([
                    ordenService.obtenerDetalle(orden.ordenId),
                    empleadoService.listarTecnicos(),
                ]);
                if (!isCurrent) return;

                const fallaInicial = detalleOrden.datosGenerales.fallaReportada ?? '';
                const accesoriosIniciales = detalleOrden.accesorios ?? '';
                setDetalle(detalleOrden);
                setTecnicos(tecnicosDisponibles);
                setFallaReportada(fallaInicial);
                setAccesorios(accesoriosIniciales);
                setValoresIniciales({
                    fallaReportada: fallaInicial,
                    accesorios: accesoriosIniciales,
                });
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar los datos de recepción.'));
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        void cargarDatos();
        return () => {
            isCurrent = false;
        };
    }, [orden.ordenId]);

    const tecnicoCambiado = Number(tecnicoId) !== orden.tecnicoId;

    const guardarCambios = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!valoresIniciales) return;

        const fallaFinal = fallaReportada.trim();
        const accesoriosFinales = accesorios.trim();
        const fallaCambiada = fallaFinal !== valoresIniciales.fallaReportada.trim();
        const accesoriosCambiados =
            accesoriosFinales !== valoresIniciales.accesorios.trim();

        if (tecnicoCambiado) {
            if (!motivoReasignacion.trim()) {
                toast.error('El motivo de reasignación es obligatorio.');
                return;
            }
            if (motivoReasignacion.trim().length < 10) {
                toast.error('Justifica la reasignación con al menos 10 caracteres.');
                return;
            }
            if (!textoRecepcionValido.test(motivoReasignacion.trim())) {
                toast.error('El motivo contiene caracteres no permitidos.');
                return;
            }
        }
        if (fallaCambiada) {
            if (!fallaFinal) {
                toast.error('La falla reportada es obligatoria.');
                return;
            }
            if (fallaFinal.length < 10) {
                toast.error('La falla reportada debe tener al menos 10 caracteres.');
                return;
            }
            if (!textoRecepcionValido.test(fallaFinal)) {
                toast.error('La falla reportada contiene caracteres no permitidos.');
                return;
            }
        }
        if (accesoriosFinales && accesoriosCambiados && !textoRecepcionValido.test(accesoriosFinales)) {
            toast.error('Los accesorios contienen caracteres no permitidos.');
            return;
        }
        if (!tecnicoCambiado && !fallaCambiada && !accesoriosCambiados) {
            toast.info('No hay cambios para guardar.');
            return;
        }

        const request: ActualizarRecepcionOrdenRequest = {};
        if (tecnicoCambiado) {
            request.tecnicoId = Number(tecnicoId);
            request.motivoReasignacion = motivoReasignacion.trim();
        }
        if (fallaCambiada) request.fallaReportada = fallaFinal;
        if (accesoriosCambiados) request.accesorios = accesoriosFinales;

        setIsSubmitting(true);
        try {
            await ordenService.actualizarRecepcion(orden.ordenId, request);
            toast.success('Cambios de recepción guardados.');
            onSaved();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudieron guardar los cambios.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const sinOtrosTecnicos = !tecnicos.some((tecnico) => tecnico.empleadoId !== orden.tecnicoId);

    return (
        <Modal
            title="Editar recepción y reasignar técnico"
            description={`${orden.codigo} · ${orden.clienteNombreCompleto} · ${orden.equipoResumen}`}
            onClose={onClose}
            disableClose={isSubmitting}
            size="2xl"
            bodyClassName="px-6 py-5"
        >
            <div className="mb-5 rounded-lg bg-sky-50 px-4 py-3 text-main text-sky-900">
                Editable mientras el técnico no confirme la recepción física.
            </div>

            {isLoading ? (
                <AsyncState state="loading" message="Cargando datos de recepción..." />
            ) : loadError || !detalle ? (
                <AsyncState
                    state="error"
                    message="No se pudieron cargar los datos. Cierra la ventana y vuelve a intentarlo."
                />
            ) : (
                <form onSubmit={guardarCambios} className="space-y-4">
                    <FormField
                        label="Técnico asignado"
                        htmlFor="recepcion-tecnico"
                        helperText={
                            sinOtrosTecnicos
                                ? 'No hay otros técnicos disponibles para reasignar esta orden.'
                                : undefined
                        }
                    >
                        <Select
                            id="recepcion-tecnico"
                            value={tecnicoId}
                            onChange={(event) => setTecnicoId(event.target.value)}
                            disabled={isSubmitting}
                        >
                            {!tecnicos.some((tecnico) => tecnico.empleadoId === orden.tecnicoId) && (
                                <option value={orden.tecnicoId}>
                                    {orden.tecnicoNombreCompleto} (asignación actual)
                                </option>
                            )}
                            {tecnicos.map((tecnico) => (
                                <option key={tecnico.empleadoId} value={tecnico.empleadoId}>
                                    {tecnico.nombres} {tecnico.apellidos}
                                </option>
                            ))}
                        </Select>
                    </FormField>

                    {tecnicoCambiado && (
                        <FormField
                            label="Motivo de reasignación"
                            htmlFor="recepcion-motivo-reasignacion"
                            helperText="La reasignación quedará registrada en el historial de la orden."
                        >
                            <Textarea
                                id="recepcion-motivo-reasignacion"
                                rows={2}
                                minLength={10}
                                required
                                value={motivoReasignacion}
                                onChange={(event) =>
                                    setMotivoReasignacion(sanitizarTextoTecnico(event.target.value))
                                }
                                disabled={isSubmitting}
                                placeholder="Explica por qué se asigna a otro técnico (mínimo 10 caracteres)"
                            />
                        </FormField>
                    )}

                    <FormField label="Falla reportada" htmlFor="recepcion-falla">
                        <Textarea
                            id="recepcion-falla"
                            rows={2}
                            value={fallaReportada}
                            onChange={(event) =>
                                setFallaReportada(sanitizarTextoTecnico(event.target.value))
                            }
                            disabled={isSubmitting}
                        />
                    </FormField>

                    <FormField label="Accesorios entregados" htmlFor="recepcion-accesorios">
                        <Input
                            id="recepcion-accesorios"
                            type="text"
                            value={accesorios}
                            onChange={(event) =>
                                setAccesorios(sanitizarTextoTecnico(event.target.value))
                            }
                            disabled={isSubmitting}
                        />
                    </FormField>

                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" size="sm" disabled={isSubmitting}>
                            {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
                        </Button>
                    </div>
                </form>
            )}
        </Modal>
    );
}
