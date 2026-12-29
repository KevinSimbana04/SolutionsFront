import { useState, type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';

import { FormField, RadioCardGroup } from '@/components/form';
import { Button, Input, Modal, Textarea } from '@/components/ui';
import {
    getErrorMessage,
    sanitizarTextoTecnico,
    soloDigitos,
    soloLetras,
    soloMontoDecimal,
} from '@/lib';
import { diagnosticoService } from '../api/diagnosis.service';
import {
    diagnosticoSchema,
    type DiagnosticoFormData,
    type DiagnosticoFormInput,
} from '../schema/diagnosis.schema';
import type { DiagnosticoRequest } from '../types';

interface DiagnosisFormProps {
    ordenId: number;
    codigoOrden: string;
    onClose: () => void;
    onSaved: () => void;
}

const valoresIniciales: DiagnosticoFormInput = {
    causaProbableTecnico: '',
    pruebasRealizadas: '',
    posibilidadesReparacion: '',
    repuestosRequeridos: '',
    valorManoObra: '',
    tiempoEstimado: '',
    justificacionInvalida: '',
    observacionesTecnico: '',
};

const opcionesViabilidad = [
    { value: 'TIENE_REPARACION', label: 'Sí, tiene reparación' },
    { value: 'SIN_REPARACION', label: 'No tiene reparación' },
] as const;

export default function DiagnosisForm({
    ordenId,
    codigoOrden,
    onClose,
    onSaved,
}: DiagnosisFormProps) {
    const [mensajesCamposSoloLetras, setMensajesCamposSoloLetras] = useState<
        Record<string, string>
    >({});
    const {
        control,
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<DiagnosticoFormInput, undefined, DiagnosticoFormData>({
        resolver: zodResolver(diagnosticoSchema),
        defaultValues: valoresIniciales,
    });

    const posibilidadesReparacion = useWatch({
        control,
        name: 'posibilidadesReparacion',
    });

    const onSubmit = async (data: DiagnosticoFormData) => {
        if (!data.posibilidadesReparacion) return;

        const request: DiagnosticoRequest = {
            causaProbableTecnico: data.causaProbableTecnico,
            pruebasRealizadas: data.pruebasRealizadas,
            posibilidadesReparacion: data.posibilidadesReparacion,
            observacionesTecnico: data.observacionesTecnico,
        };

        if (data.posibilidadesReparacion === 'TIENE_REPARACION') {
            request.repuestosRequeridos = data.repuestosRequeridos;
            request.valorManoObra = data.valorManoObra;
            request.tiempoEstimado = data.tiempoEstimado;
        } else {
            request.justificacionInvalida = data.justificacionInvalida;
        }

        try {
            await diagnosticoService.emitirDiagnostico(ordenId, request);
            toast.success('Diagnóstico registrado correctamente.');
            onSaved();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo registrar el diagnóstico.'));
        }
    };

    const tieneReparacion = posibilidadesReparacion === 'TIENE_REPARACION';
    const sinReparacion = posibilidadesReparacion === 'SIN_REPARACION';

    const manejarTextoSoloLetras = (
        campo: string,
        event: ChangeEvent<HTMLTextAreaElement>,
    ) => {
        const valorOriginal = event.target.value;
        const valorFiltrado = soloLetras(valorOriginal);
        event.target.value = valorFiltrado;
        setMensajesCamposSoloLetras((mensajes) => ({
            ...mensajes,
            [campo]:
                valorOriginal === valorFiltrado
                    ? ''
                    : 'Solo se permiten letras, tildes, ñ y espacios; no ingreses números ni símbolos.',
        }));
    };

    return (
        <Modal
            title="Registrar diagnóstico técnico"
            description={`Orden ${codigoOrden}`}
            onClose={onClose}
            disableClose={isSubmitting}
            size="3xl"
            bodyClassName="px-6 py-5"
        >
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <FormField
                    label="Falla técnica confirmada"
                    htmlFor="diagnostico-causa"
                    helperText="Escribe solo letras, tildes, ñ y espacios."
                    error={
                        errors.causaProbableTecnico?.message ||
                        mensajesCamposSoloLetras.causaProbableTecnico ||
                        undefined
                    }
                    className="mb-4"
                >
                    <Textarea
                        id="diagnostico-causa"
                        rows={3}
                        hasError={Boolean(
                            errors.causaProbableTecnico ||
                                mensajesCamposSoloLetras.causaProbableTecnico,
                        )}
                        placeholder="Describe la causa probable confirmada (mínimo 10 caracteres)"
                        disabled={isSubmitting}
                        {...register('causaProbableTecnico', {
                            onChange: (event) =>
                                manejarTextoSoloLetras('causaProbableTecnico', event),
                        })}
                    />
                </FormField>

                <FormField
                    label="Pruebas y mediciones realizadas"
                    htmlFor="diagnostico-pruebas"
                    error={errors.pruebasRealizadas?.message}
                    className="mb-4"
                >
                    <Textarea
                        id="diagnostico-pruebas"
                        rows={3}
                        hasError={Boolean(errors.pruebasRealizadas)}
                        placeholder="Detalla las pruebas y mediciones (mínimo 10 caracteres)"
                        disabled={isSubmitting}
                        {...register('pruebasRealizadas', {
                            onChange: (event) => {
                                event.target.value = sanitizarTextoTecnico(event.target.value);
                            },
                        })}
                    />
                </FormField>

                <RadioCardGroup
                    legend="¿El equipo tiene reparación?"
                    options={opcionesViabilidad}
                    error={errors.posibilidadesReparacion?.message}
                    disabled={isSubmitting}
                    className="mb-5"
                    inputProps={register('posibilidadesReparacion')}
                />

                {tieneReparacion && (
                    <section aria-labelledby="diagnostico-presupuesto-title" className="mb-5">
                        <h3 id="diagnostico-presupuesto-title" className="mb-3 text-h3 text-primary">
                            Estimación de reparación
                        </h3>
                        <div className="grid gap-x-6 sm:grid-cols-2">
                            <FormField
                                label="Valor estimado de mano de obra"
                                htmlFor="diagnostico-mano-obra"
                                error={errors.valorManoObra?.message}
                                className="mb-4"
                            >
                                <Input
                                    id="diagnostico-mano-obra"
                                    type="text"
                                    inputMode="decimal"
                                    hasError={Boolean(errors.valorManoObra)}
                                    disabled={isSubmitting}
                                    {...register('valorManoObra', {
                                        onChange: (event) => {
                                            event.target.value = soloMontoDecimal(
                                                event.target.value,
                                            );
                                        },
                                    })}
                                />
                            </FormField>

                            <FormField
                                label="Tiempo estimado (días hábiles)"
                                htmlFor="diagnostico-tiempo"
                                error={errors.tiempoEstimado?.message}
                                className="mb-4"
                            >
                                <Input
                                    id="diagnostico-tiempo"
                                    type="text"
                                    inputMode="numeric"
                                    hasError={Boolean(errors.tiempoEstimado)}
                                    disabled={isSubmitting}
                                    {...register('tiempoEstimado', {
                                        onChange: (event) => {
                                            event.target.value = soloDigitos(event.target.value);
                                        },
                                    })}
                                />
                            </FormField>
                        </div>

                        <FormField
                            label="Repuestos requeridos"
                            htmlFor="diagnostico-repuestos"
                            error={errors.repuestosRequeridos?.message}
                            className="mb-4"
                        >
                            <Textarea
                                id="diagnostico-repuestos"
                                rows={2}
                                hasError={Boolean(errors.repuestosRequeridos)}
                                disabled={isSubmitting}
                                {...register('repuestosRequeridos', {
                                    onChange: (event) => {
                                        event.target.value = sanitizarTextoTecnico(
                                            event.target.value,
                                        );
                                    },
                                })}
                            />
                        </FormField>
                    </section>
                )}

                {sinReparacion && (
                    <FormField
                        label="Justificación técnica de inviabilidad"
                        htmlFor="diagnostico-justificacion"
                        helperText="Escribe solo letras, tildes, ñ y espacios."
                        error={
                            errors.justificacionInvalida?.message ||
                            mensajesCamposSoloLetras.justificacionInvalida ||
                            undefined
                        }
                        className="mb-5"
                    >
                        <Textarea
                            id="diagnostico-justificacion"
                            rows={3}
                            hasError={Boolean(
                                errors.justificacionInvalida ||
                                    mensajesCamposSoloLetras.justificacionInvalida,
                            )}
                            placeholder="Explica por qué el equipo no tiene reparación (mínimo 15 caracteres)"
                            disabled={isSubmitting}
                            {...register('justificacionInvalida', {
                                onChange: (event) =>
                                    manejarTextoSoloLetras('justificacionInvalida', event),
                            })}
                        />
                    </FormField>
                )}

                <FormField
                    label="Observaciones (opcional)"
                    htmlFor="diagnostico-observaciones"
                    helperText="Escribe solo letras, tildes, ñ y espacios."
                    error={
                        errors.observacionesTecnico?.message ||
                        mensajesCamposSoloLetras.observacionesTecnico ||
                        undefined
                    }
                    className="mb-5"
                >
                    <Textarea
                        id="diagnostico-observaciones"
                        rows={2}
                        hasError={Boolean(
                            errors.observacionesTecnico ||
                                mensajesCamposSoloLetras.observacionesTecnico,
                        )}
                        disabled={isSubmitting}
                        {...register('observacionesTecnico', {
                            onChange: (event) =>
                                manejarTextoSoloLetras('observacionesTecnico', event),
                        })}
                    />
                </FormField>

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
                        {isSubmitting ? 'Guardando...' : 'Emitir diagnóstico'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
