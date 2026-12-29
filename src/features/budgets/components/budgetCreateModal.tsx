import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { toast } from 'react-toastify';

import { AsyncState } from '@/components/data';
import { FormField } from '@/components/form';
import { Button, Input, Modal } from '@/components/ui';
import { diagnosticoService } from '@/features/diagnosis/api/diagnosis.service';
import type { DiagnosticoResponse } from '@/features/diagnosis/types';
import {
    formatearMoneda,
    getErrorMessage,
    soloDigitos,
    soloMontoDecimal,
} from '@/lib';
import { presupuestoService } from '../api/budget.service';
import {
    crearPresupuestoSchema,
    type CrearPresupuestoFormData,
    type CrearPresupuestoFormInput,
} from '../schema/budget.schema';

interface BudgetCreateModalProps {
    ordenId: number;
    codigoOrden: string;
    onClose: () => void;
    onCreated: () => void;
}

export default function BudgetCreateModal({
    ordenId,
    codigoOrden,
    onClose,
    onCreated,
}: BudgetCreateModalProps) {
    const {
        control,
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<CrearPresupuestoFormInput, undefined, CrearPresupuestoFormData>({
        resolver: zodResolver(crearPresupuestoSchema),
        defaultValues: {
            costoManoObra: '',
            repuestos: [],
        },
    });
    const { fields, append, remove } = useFieldArray({ control, name: 'repuestos' });
    const [diagnostico, setDiagnostico] = useState<DiagnosticoResponse | null>(null);
    const [isLoadingDiagnostico, setIsLoadingDiagnostico] = useState(true);
    const [diagnosticoError, setDiagnosticoError] = useState(false);
    const [diagnosticoReloadKey, setDiagnosticoReloadKey] = useState(0);

    useEffect(() => {
        let isCurrent = true;

        const cargarDiagnostico = async () => {
            try {
                const data = await diagnosticoService.obtenerDiagnostico(ordenId);
                if (!isCurrent) return;

                setDiagnostico(data);
                setDiagnosticoError(false);
                const repuestosSugeridos =
                    data.repuestosRequeridos
                        ?.split(/[\n,;]+/)
                        .map((repuesto) => repuesto.trim())
                        .filter(Boolean) ?? [];
                reset({
                    costoManoObra:
                        data.valorManoObra == null ? '' : String(data.valorManoObra),
                    repuestos:
                        repuestosSugeridos.length > 0 &&
                        repuestosSugeridos.every((repuesto) => repuesto.length <= 120)
                            ? repuestosSugeridos.map((nombreRepuesto) => ({
                                  nombreRepuesto,
                                  cantidad: '',
                                  costoUnitario: '',
                              }))
                            : [],
                });
            } catch (error) {
                if (isCurrent) {
                    setDiagnosticoError(true);
                    toast.error(
                        getErrorMessage(error, 'No se pudo cargar el diagnóstico técnico.'),
                    );
                }
            } finally {
                if (isCurrent) setIsLoadingDiagnostico(false);
            }
        };

        void cargarDiagnostico();
        return () => {
            isCurrent = false;
        };
    }, [diagnosticoReloadKey, ordenId, reset]);

    const emitir = async (data: CrearPresupuestoFormData) => {
        if (!diagnostico || isLoadingDiagnostico || diagnosticoError) return;
        try {
            await presupuestoService.emitirPresupuesto(ordenId, data);
            toast.success(`Presupuesto de la orden ${codigoOrden} enviado al cliente.`);
            onCreated();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo emitir el presupuesto.'));
        }
    };

    return (
        <Modal
            title="Emitir presupuesto"
            description={`Orden ${codigoOrden}`}
            onClose={onClose}
            disableClose={isSubmitting}
            size="3xl"
            bodyClassName="px-6 py-5"
        >
            {isLoadingDiagnostico ? (
                <AsyncState state="loading" message="Cargando el diagnóstico técnico..." />
            ) : diagnosticoError || !diagnostico ? (
                <AsyncState
                    state="error"
                    message="No se pudo cargar el diagnóstico. Es necesario consultarlo antes de emitir el presupuesto."
                    onRetry={() => {
                        setIsLoadingDiagnostico(true);
                        setDiagnosticoError(false);
                        setDiagnosticoReloadKey((key) => key + 1);
                    }}
                    className="py-5"
                />
            ) : (
                <form onSubmit={handleSubmit(emitir)} className="space-y-6">
                    <section className="space-y-3 rounded-lg bg-sky-50 p-4 text-main text-sky-950">
                        <div>
                            <h3 className="font-semibold">Referencia del diagnóstico técnico</h3>
                            <p className="mt-1 whitespace-pre-wrap">
                                {diagnostico.causaProbableTecnico}
                            </p>
                        </div>
                        <p>
                            <span className="font-medium">Pruebas realizadas: </span>
                            {diagnostico.pruebasRealizadas}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                            <p>
                                <span className="font-medium">Mano de obra sugerida: </span>
                                {diagnostico.valorManoObra == null
                                    ? 'No indicada'
                                    : formatearMoneda(Number(diagnostico.valorManoObra))}
                            </p>
                            <p>
                                <span className="font-medium">Tiempo estimado: </span>
                                {diagnostico.tiempoEstimado == null
                                    ? 'No indicado'
                                    : `${diagnostico.tiempoEstimado} días`}
                            </p>
                        </div>
                        <p className="whitespace-pre-wrap">
                            <span className="font-medium">Repuestos recomendados: </span>
                            {diagnostico.repuestosRequeridos || 'No se recomendaron repuestos.'}
                        </p>
                    </section>

                    <FormField
                        label="Costo de mano de obra definido por administración"
                        htmlFor="costoManoObra"
                        error={errors.costoManoObra?.message}
                    >
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-500">
                                $
                            </span>
                            <Input
                                id="costoManoObra"
                                type="text"
                                inputMode="decimal"
                                hasError={Boolean(errors.costoManoObra)}
                                className="pl-7"
                                {...register('costoManoObra', {
                                    onChange: (event) => {
                                        event.target.value = soloMontoDecimal(event.target.value);
                                    },
                                })}
                            />
                        </div>
                    </FormField>

                    <section>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h3 className="text-h3 text-dark">Detalle comercial de repuestos</h3>
                                <p className="text-footer text-gray-500">
                                    Revisa la recomendación técnica y define cantidad y precio unitario.
                                </p>
                            </div>
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                    append({ nombreRepuesto: '', cantidad: '', costoUnitario: '' })
                                }
                            >
                                <LuPlus className="h-4 w-4" aria-hidden="true" />
                                Agregar repuesto
                            </Button>
                        </div>

                        <div className="space-y-3">
                            {fields.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="grid gap-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-[minmax(0,1fr)_110px_150px_auto]"
                                >
                                    <FormField
                                        label="Nombre"
                                        htmlFor={`repuesto-${index}-nombre`}
                                        error={errors.repuestos?.[index]?.nombreRepuesto?.message}
                                        labelClassName="text-footer font-medium text-gray-600"
                                    >
                                        <Input
                                            id={`repuesto-${index}-nombre`}
                                            maxLength={120}
                                            hasError={Boolean(errors.repuestos?.[index]?.nombreRepuesto)}
                                            {...register(`repuestos.${index}.nombreRepuesto`)}
                                        />
                                    </FormField>

                                    <FormField
                                        label="Cantidad"
                                        htmlFor={`repuesto-${index}-cantidad`}
                                        error={errors.repuestos?.[index]?.cantidad?.message}
                                        labelClassName="text-footer font-medium text-gray-600"
                                    >
                                        <Input
                                            id={`repuesto-${index}-cantidad`}
                                            type="text"
                                            inputMode="numeric"
                                            hasError={Boolean(errors.repuestos?.[index]?.cantidad)}
                                            {...register(`repuestos.${index}.cantidad`, {
                                                onChange: (event) => {
                                                    event.target.value = soloDigitos(event.target.value);
                                                },
                                            })}
                                        />
                                    </FormField>

                                    <FormField
                                        label="Costo unitario"
                                        htmlFor={`repuesto-${index}-costo`}
                                        error={errors.repuestos?.[index]?.costoUnitario?.message}
                                        labelClassName="text-footer font-medium text-gray-600"
                                    >
                                        <Input
                                            id={`repuesto-${index}-costo`}
                                            type="text"
                                            inputMode="decimal"
                                            hasError={Boolean(errors.repuestos?.[index]?.costoUnitario)}
                                            {...register(`repuestos.${index}.costoUnitario`, {
                                                onChange: (event) => {
                                                    event.target.value = soloMontoDecimal(
                                                        event.target.value,
                                                    );
                                                },
                                            })}
                                        />
                                    </FormField>

                                    <div className="flex items-start sm:pt-7">
                                        <button
                                            type="button"
                                            onClick={() => remove(index)}
                                            aria-label={`Eliminar repuesto ${index + 1}`}
                                            className="rounded-md p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                                        >
                                            <LuTrash2 className="h-5 w-5" aria-hidden="true" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <p className="text-footer text-gray-500">
                        El subtotal, el IVA y el total serán calculados por el servidor.
                    </p>

                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isSubmitting || !diagnostico || isLoadingDiagnostico}
                        >
                            {isSubmitting ? 'Enviando...' : 'Enviar presupuesto'}
                        </Button>
                    </div>
                </form>
            )}
        </Modal>
    );
}
