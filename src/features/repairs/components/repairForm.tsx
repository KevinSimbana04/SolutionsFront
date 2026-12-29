import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';

import { FormField, RadioCardGroup } from '@/components/form';
import { Button, Modal, Select, Textarea } from '@/components/ui';
import { presupuestoService } from '@/features/budgets/api/budget.service';
import type { RepuestoAprobado } from '@/features/budgets/types';
import { getErrorMessage, sanitizarTextoTecnico } from '@/lib';

import { reparacionService } from '../api/repair.service';
import {
    registrarAvanceReparacionSchema,
    type RegistrarAvanceReparacionFormData,
    type RegistrarAvanceReparacionFormInput,
} from '../schema/repair.schema';

interface RepairFormProps {
    ordenId: number;
    codigoOrden: string;
    onClose: () => void;
    onSaved: () => void;
}

const valoresIniciales: RegistrarAvanceReparacionFormInput = {
    estadoOperativo: 'EN_REPARACION',
    bitacoraDeAcciones: '',
    motivoFallo: '',
    resultadoPrueba: '',
    historialPruebas: '',
    repuestosUtilizadosIds: [],
};

const opcionesPrueba = [
    { value: 'PRUEBAS_SATISFACTORIAS', label: 'Sí, fueron satisfactorias' },
    { value: 'PRUEBAS_FALLIDAS', label: 'No, se encontraron fallas' },
] as const;

export default function RepairForm({
    ordenId,
    codigoOrden,
    onClose,
    onSaved,
}: RepairFormProps) {
    const [repuestos, setRepuestos] = useState<RepuestoAprobado[]>([]);
    const [repuestosCargando, setRepuestosCargando] = useState(true);
    const [repuestosError, setRepuestosError] = useState(false);

    const {
        control,
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<
        RegistrarAvanceReparacionFormInput,
        undefined,
        RegistrarAvanceReparacionFormData
    >({
        resolver: zodResolver(registrarAvanceReparacionSchema),
        defaultValues: valoresIniciales,
    });

    const estadoOperativo = useWatch({ control, name: 'estadoOperativo' });
    const resultadoPrueba = useWatch({ control, name: 'resultadoPrueba' });
    const mostrarMotivoFallo =
        estadoOperativo === 'EN_ESPERA_REPUESTOS' ||
        (estadoOperativo === 'EN_PRUEBAS' && resultadoPrueba === 'PRUEBAS_FALLIDAS');
    const mostrarHistorialPruebas =
        estadoOperativo === 'EN_PRUEBAS' && resultadoPrueba === 'PRUEBAS_SATISFACTORIAS';

    useEffect(() => {
        let isCurrent = true;

        const cargarRepuestos = async () => {
            setRepuestosCargando(true);
            setRepuestosError(false);
            try {
                const data = await presupuestoService.listarRepuestosAprobados(ordenId);
                if (isCurrent) setRepuestos(data);
            } catch (error) {
                if (isCurrent) {
                    setRepuestosError(true);
                    toast.error(
                        getErrorMessage(error, 'No se pudieron cargar los repuestos aprobados.'),
                    );
                }
            } finally {
                if (isCurrent) setRepuestosCargando(false);
            }
        };

        void cargarRepuestos();
        return () => {
            isCurrent = false;
        };
    }, [ordenId]);

    const onSubmit = async (data: RegistrarAvanceReparacionFormData) => {
        try {
            await reparacionService.registrarAvance(ordenId, data);
            toast.success('Avance de reparación registrado correctamente.');
            onSaved();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo registrar el avance de reparación.'));
        }
    };

    return (
        <Modal
            title="Registrar avance de reparación"
            description={`Orden ${codigoOrden}`}
            onClose={onClose}
            disableClose={isSubmitting}
            size="3xl"
            bodyClassName="px-6 py-5"
        >
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="grid gap-x-6 sm:grid-cols-2">
                    <FormField
                        label="Acción de reparación"
                        htmlFor="reparacion-estado"
                        error={errors.estadoOperativo?.message}
                        className="mb-4"
                    >
                        <Select
                            id="reparacion-estado"
                            hasError={Boolean(errors.estadoOperativo)}
                            disabled={isSubmitting}
                            {...register('estadoOperativo')}
                        >
                            <option value="EN_REPARACION">Registrar reparación en curso</option>
                            <option value="EN_ESPERA_REPUESTOS">Pausar por espera de repuestos</option>
                            <option value="REPARACION_TERMINADA">
                                Finalizar reparación y pasar a pruebas
                            </option>
                            <option value="EN_PRUEBAS">Registrar pruebas de calidad</option>
                        </Select>
                    </FormField>

                    <FormField
                        label="Acciones realizadas"
                        htmlFor="reparacion-bitacora"
                        error={errors.bitacoraDeAcciones?.message}
                        className="mb-4"
                    >
                        <Textarea
                            id="reparacion-bitacora"
                            rows={3}
                            hasError={Boolean(errors.bitacoraDeAcciones)}
                            placeholder="Describe el trabajo realizado (mínimo 10 caracteres)"
                            disabled={isSubmitting}
                            {...register('bitacoraDeAcciones', {
                                onChange: (event) => {
                                    event.target.value = sanitizarTextoTecnico(event.target.value);
                                },
                            })}
                        />
                    </FormField>
                </div>

                {mostrarMotivoFallo && (
                    <FormField
                        label={
                            estadoOperativo === 'EN_ESPERA_REPUESTOS'
                                ? 'Motivo de espera de repuestos'
                                : 'Motivo del fallo en las pruebas'
                        }
                        htmlFor="reparacion-motivo"
                        error={errors.motivoFallo?.message}
                        className="mb-4"
                    >
                        <Textarea
                            id="reparacion-motivo"
                            rows={3}
                            hasError={Boolean(errors.motivoFallo)}
                            placeholder="Explica el motivo (mínimo 10 caracteres)"
                            disabled={isSubmitting}
                            {...register('motivoFallo', {
                                onChange: (event) => {
                                    event.target.value = sanitizarTextoTecnico(event.target.value);
                                },
                            })}
                        />
                    </FormField>
                )}

                {estadoOperativo === 'EN_PRUEBAS' && (
                    <RadioCardGroup
                        legend="¿Las pruebas de calidad fueron satisfactorias?"
                        options={opcionesPrueba}
                        error={errors.resultadoPrueba?.message}
                        disabled={isSubmitting}
                        className="mb-4"
                        inputProps={register('resultadoPrueba')}
                    />
                )}

                {mostrarHistorialPruebas && (
                    <FormField
                        label="Observaciones de las pruebas"
                        htmlFor="reparacion-historial-pruebas"
                        error={errors.historialPruebas?.message}
                        className="mb-4"
                    >
                        <Textarea
                            id="reparacion-historial-pruebas"
                            rows={3}
                            hasError={Boolean(errors.historialPruebas)}
                            placeholder="Describe los resultados y observaciones (mínimo 10 caracteres)"
                            disabled={isSubmitting}
                            {...register('historialPruebas', {
                                onChange: (event) => {
                                    event.target.value = sanitizarTextoTecnico(event.target.value);
                                },
                            })}
                        />
                    </FormField>
                )}

                <div className="mb-5">
                    <h3 className="mb-1 text-label text-dark">Repuestos aprobados utilizados</h3>
                    <p className="mb-3 text-footer text-gray-500">
                        Selecciona solo los repuestos instalados durante esta reparación.
                    </p>
                    {repuestosCargando ? (
                        <p className="text-main text-gray-500">Cargando repuestos aprobados...</p>
                    ) : repuestosError ? (
                        <p className="text-main text-red-600" role="alert">
                            No se pudieron cargar los repuestos. Puedes registrar el avance sin
                            seleccionarlos.
                        </p>
                    ) : repuestos.length === 0 ? (
                        <p className="text-main text-gray-500">
                            No hay repuestos aprobados para esta orden.
                        </p>
                    ) : (
                        <div className="max-h-44 space-y-2 overflow-y-auto rounded-md border border-gray-200 p-3">
                            {repuestos.map((repuesto) => (
                                <label
                                    key={repuesto.id}
                                    htmlFor={`repuesto-utilizado-${repuesto.id}`}
                                    className="flex items-center justify-between gap-3 text-main"
                                >
                                    <span className="flex items-center gap-2">
                                        <input
                                            id={`repuesto-utilizado-${repuesto.id}`}
                                            type="checkbox"
                                            value={repuesto.id}
                                            disabled={repuesto.utilizadoReparacion || isSubmitting}
                                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            {...register('repuestosUtilizadosIds')}
                                        />
                                        <span>
                                            {repuesto.nombreRepuesto} (cant. {repuesto.cantidad})
                                        </span>
                                    </span>
                                    {repuesto.utilizadoReparacion && (
                                        <span className="text-footer text-gray-500">
                                            Ya utilizado
                                        </span>
                                    )}
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                    >
                        {isSubmitting ? 'Guardando...' : 'Registrar avance'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
