import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import { FormField } from "@/components/form";
import { Button, Input } from "@/components/ui";
import { getErrorMessage } from "@/lib";
import { parametrosService } from "../api/parameter.service";
import { parametrosSchema, type ParametrosFormData } from "../schema/parameter.schema";
import type { ParametroGeneral } from "../types";

const valoresIniciales: ParametrosFormData = {
    iva: 15,
    tiempoGarantia: 2,
    tiempoMaximoEntrega: 5,
    tiempoLimiteDiagnostico: 3,
    tiempoLimitePresupuesto: 3,
};

export default function ParametrosForm() {
    const [isLoading, setIsLoading] = useState(true);
    const [reloadCount, setReloadCount] = useState(0);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ParametrosFormData>({
        resolver: zodResolver(parametrosSchema),
        defaultValues: valoresIniciales,
    });

    useEffect(() => {
        let isCurrent = true;
        const cargarParametros = async () => {
            setIsLoading(true);
            try {
                const parametros = await parametrosService.obtenerParametros();
                if (isCurrent) {
                    reset({
                        iva: parametros.iva,
                        tiempoGarantia: parametros.tiempoGarantia,
                        tiempoMaximoEntrega: parametros.tiempoMaximoEntrega,
                        tiempoLimiteDiagnostico: parametros.tiempoLimiteDiagnostico,
                        tiempoLimitePresupuesto: parametros.tiempoLimitePresupuesto,
                    });
                }
            } catch (error) {
                if (isCurrent) toast.error(getErrorMessage(error, "No se pudieron cargar los parámetros."));
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };
        void cargarParametros();
        return () => { isCurrent = false; };
    }, [reloadCount, reset]);

    const onSubmit = async (data: ParametrosFormData) => {
        try {
            const response: ParametroGeneral = await parametrosService.actualizarParametros(data);
            reset(response); // Actualiza los campos con lo que responde el servidor
            toast.success(response.mensaje || "Parámetros actualizados correctamente.");
        } catch (error) {
            toast.error(getErrorMessage(error, "No se pudieron guardar los parámetros."));
        }
    };

    return (
        <section className="w-full overflow-hidden rounded-xl bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-h1 text-dark mb-1">Parámetros del Sistema</h1>
            <p className="text-footer text-gray-500 mb-6">Valores globales para los cálculos y plazos operativos.</p>

            {isLoading ? (
                <div className="py-8 text-center text-gray-500">Cargando parámetros...</div>
            ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="grid gap-5 md:grid-cols-2">
                        <FormField
                            label="IVA (%)"
                            htmlFor="iva"
                            error={errors.iva?.message}
                            labelClassName="font-medium"
                        >
                            <Input
                                id="iva"
                                type="number"
                                hasError={Boolean(errors.iva)}
                                {...register("iva", { valueAsNumber: true })}
                            />
                        </FormField>

                        <FormField
                            label="Garantía (Meses)"
                            htmlFor="tiempoGarantia"
                            error={errors.tiempoGarantia?.message}
                            labelClassName="font-medium"
                        >
                            <Input
                                id="tiempoGarantia"
                                type="number"
                                hasError={Boolean(errors.tiempoGarantia)}
                                {...register("tiempoGarantia", { valueAsNumber: true })}
                            />
                        </FormField>

                        <FormField
                            label="Max. Entrega (Días)"
                            htmlFor="tiempoMaximoEntrega"
                            error={errors.tiempoMaximoEntrega?.message}
                            labelClassName="font-medium"
                        >
                            <Input
                                id="tiempoMaximoEntrega"
                                type="number"
                                hasError={Boolean(errors.tiempoMaximoEntrega)}
                                {...register("tiempoMaximoEntrega", { valueAsNumber: true })}
                            />
                        </FormField>

                        <FormField
                            label="Límite Diagnóstico (Días)"
                            htmlFor="tiempoLimiteDiagnostico"
                            error={errors.tiempoLimiteDiagnostico?.message}
                            labelClassName="font-medium"
                        >
                            <Input
                                id="tiempoLimiteDiagnostico"
                                type="number"
                                hasError={Boolean(errors.tiempoLimiteDiagnostico)}
                                {...register("tiempoLimiteDiagnostico", { valueAsNumber: true })}
                            />
                        </FormField>

                        <FormField
                            label="Límite Presupuesto (Días)"
                            htmlFor="tiempoLimitePresupuesto"
                            error={errors.tiempoLimitePresupuesto?.message}
                            labelClassName="font-medium"
                        >
                            <Input
                                id="tiempoLimitePresupuesto"
                                type="number"
                                hasError={Boolean(errors.tiempoLimitePresupuesto)}
                                {...register("tiempoLimitePresupuesto", { valueAsNumber: true })}
                            />
                        </FormField>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => setReloadCount((c) => c + 1)}
                            className="px-5"
                        >
                            Restaurar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-5"
                        >
                            {isSubmitting ? "Guardando..." : "Guardar cambios"}
                        </Button>
                    </div>
                </form>
            )}
        </section>
    );
}