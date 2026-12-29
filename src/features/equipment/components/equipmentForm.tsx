import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "react-toastify";

import { FileDropzone, FormField } from "@/components/form";
import { Button, Input, Select, Textarea } from "@/components/ui";
import {
    getErrorMessage,
    sanitizarMarca,
    sanitizarModelo,
    sanitizarTextoDescriptivo,
    soloLetras,
} from "@/lib";
import { equipoService } from "../api/equipment.service";
import { equipoSchema, tiposEquipo, type EquipoFormData } from "../schema/equipment.schema";
import type { EquipoRequest } from "../types";
import CustomerCombobox from "./CustomerCombobox";

import { clienteService } from "@/features/customer/api/customer.service";
import type { ClienteResponse } from "@/features/customer/types";

interface EquipoFormProps {
    onCreated?: () => void;
}

export default function EquipoForm({ onCreated }: EquipoFormProps) {
    const [clientes, setClientes] = useState<ClienteResponse[]>([]);
    const [clientesCargando, setClientesCargando] = useState(true);
    const [formResetKey, setFormResetKey] = useState(0);
    const [fotoNombre, setFotoNombre] = useState("");

    const {
        control,
        register,
        handleSubmit,
        reset,
        setValue,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<EquipoFormData>({
        resolver: zodResolver(equipoSchema),
        defaultValues: {
            clienteId: "",
            tipoEquipo: undefined,
            marca: "",
            modelo: "",
            numeroSerie: "",
            color: "",
            accesorios: "",
            estadoFisicoInicial: "",
            fotografiaInicial: "",
            fallaReportada: "",
            observaciones: "",
        },
    });
    const clienteIdSeleccionado = useWatch({ control, name: "clienteId" });

    useEffect(() => {
        let isCurrent = true;
        const cargarClientes = async () => {
            setClientesCargando(true);
            try {
                const data = await clienteService.listarClientes();
                if (isCurrent) setClientes(data);
            } catch (error) {
                if (isCurrent) {
                    toast.error(getErrorMessage(error, "No se pudieron cargar los clientes."));
                }
            } finally {
                if (isCurrent) setClientesCargando(false);
            }
        };
        void cargarClientes();
        return () => {
            isCurrent = false;
        };
    }, []);

    const procesarFotografia = (file?: File) => {
        if (!file) return;
        setFotoNombre("");

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setValue("fotografiaInicial", "", { shouldDirty: true });
            setError("fotografiaInicial", {
                type: "validate",
                message: "La fotografía debe estar en formato JPG o PNG",
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setValue("fotografiaInicial", reader.result, {
                    shouldDirty: true,
                    shouldValidate: true,
                });
                setFotoNombre(file.name);
            } else {
                setValue("fotografiaInicial", "", { shouldDirty: true });
                setError("fotografiaInicial", {
                    type: "validate",
                    message: "No se pudo leer la fotografía. Inténtalo nuevamente.",
                });
            }
        };
        reader.onerror = () => {
            setValue("fotografiaInicial", "", { shouldDirty: true });
            setError("fotografiaInicial", {
                type: "validate",
                message: "No se pudo leer la fotografía. Inténtalo nuevamente.",
            });
        };
        reader.readAsDataURL(file);
    };

    const limpiarEstadoFormulario = () => {
        reset();
        setFormResetKey((key) => key + 1);
        setFotoNombre("");
    };

    const onSubmit = async (data: EquipoFormData) => {
        const request: EquipoRequest = {
            ...data,
            clienteId: Number(data.clienteId),
        };
        try {
            const response = await equipoService.registrarEquipo(request);
            toast.success(response.mensaje || "Equipo registrado correctamente.");
            limpiarEstadoFormulario();
            onCreated?.();
        } catch (error) {
            toast.error(getErrorMessage(error, "No se pudo registrar el equipo."));
        }
    };

    return (
        <section className="w-full overflow-hidden rounded-xl bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-h1 text-dark">Registrar equipo</h2>
            <p className="mb-4 mt-1 text-footer text-gray-500">
                Completa la información del equipo recibido y su estado inicial.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <section aria-labelledby="equipo-section-title" className="mb-4 rounded-lg border border-gray-200 p-3 sm:p-4">
                    <h3 id="equipo-section-title" className="mb-3 text-h3 text-primary">Equipo</h3>
                    <div className="grid gap-x-6 sm:grid-cols-2">
                        <input type="hidden" {...register("clienteId")} />
                        <CustomerCombobox
                            key={formResetKey}
                            clientes={clientes}
                            isLoading={clientesCargando}
                            selectedClientId={clienteIdSeleccionado}
                            onSelectClient={(clientId) =>
                                setValue("clienteId", clientId, {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                })
                            }
                            onClearClient={() =>
                                setValue("clienteId", "", {
                                    shouldDirty: true,
                                })
                            }
                            error={errors.clienteId?.message}
                        />

                        <FormField
                            label="Tipo de equipo"
                            htmlFor="equipo-tipo"
                            error={errors.tipoEquipo?.message}
                            className="mb-3"
                        >
                            <Select
                                id="equipo-tipo"
                                hasError={Boolean(errors.tipoEquipo)}
                                {...register("tipoEquipo")}
                            >
                                <option value="">Selecciona un tipo</option>
                                {tiposEquipo.map((tipo) => (
                                    <option key={tipo} value={tipo}>
                                        {tipo.replaceAll("_", " ")}
                                    </option>
                                ))}
                            </Select>
                        </FormField>

                        {([
                            ["marca", "Marca"],
                            ["modelo", "Modelo"],
                            ["numeroSerie", "Número de serie"],
                            ["color", "Color"],
                        ] as const).map(([name, label]) => (
                            <FormField
                                key={name}
                                label={label}
                                htmlFor={`equipo-${name}`}
                                error={errors[name]?.message}
                                className="mb-3"
                            >
                                <Input
                                    id={`equipo-${name}`}
                                    type="text"
                                    hasError={Boolean(errors[name])}
                                    maxLength={name === "marca" || name === "modelo" ? 50 : name === "numeroSerie" ? 30 : 50}
                                    inputMode={name === "numeroSerie" ? "text" : undefined}
                                    placeholder={
                                        name === "marca" ? "Marca del fabricante"
                                            : name === "modelo" ? "Modelo del equipo"
                                                : name === "numeroSerie" ? "Número de serie del equipo"
                                                    : "Color del equipo"
                                    }
                                    {...register(name, {
                                        onChange: (event) => {
                                            if (name === "marca") {
                                                event.target.value = sanitizarMarca(event.target.value);
                                            } else if (name === "modelo") {
                                                event.target.value = sanitizarModelo(event.target.value);
                                            } else if (name === "color") {
                                                event.target.value = soloLetras(event.target.value);
                                            }
                                        },
                                    })}
                                />
                            </FormField>
                        ))}

                    </div>
                </section>

                <section aria-labelledby="estado-inicial-section-title" className="mb-4 rounded-lg border border-gray-200 p-3 sm:p-4">
                    <h3 id="estado-inicial-section-title" className="mb-3 text-h3 text-primary">Estado inicial</h3>
                    <div className="grid gap-x-6 sm:grid-cols-2">
                        <FormField
                            label="Accesorios"
                            htmlFor="equipo-accesorios"
                            error={errors.accesorios?.message}
                            className="mb-3"
                        >
                            <Textarea
                                id="equipo-accesorios"
                                rows={2}
                                hasError={Boolean(errors.accesorios)}
                                placeholder="Accesorios que acompañan al equipo"
                                {...register("accesorios", {
                                    onChange: (event) => {
                                        event.target.value = sanitizarTextoDescriptivo(event.target.value);
                                    },
                                })}
                            />
                        </FormField>

                        <FormField
                            label="Falla reportada"
                            htmlFor="equipo-falla"
                            error={errors.fallaReportada?.message}
                            className="mb-3"
                        >
                            <Textarea
                                id="equipo-falla"
                                rows={2}
                                hasError={Boolean(errors.fallaReportada)}
                                placeholder="Describe el problema indicado por el cliente."
                                {...register("fallaReportada", {
                                    onChange: (event) => {
                                        event.target.value = sanitizarTextoDescriptivo(event.target.value);
                                    },
                                })}
                            />
                        </FormField>

                        <FormField
                            label="Estado físico inicial"
                            htmlFor="equipo-estado-fisico"
                            error={errors.estadoFisicoInicial?.message}
                            className="mb-3"
                        >
                            <Textarea
                                id="equipo-estado-fisico"
                                rows={2}
                                hasError={Boolean(errors.estadoFisicoInicial)}
                                placeholder="Describe rayones, golpes o daños visibles."
                                {...register("estadoFisicoInicial", {
                                    onChange: (event) => {
                                        event.target.value = sanitizarTextoDescriptivo(event.target.value);
                                    },
                                })}
                            />
                        </FormField>

                        <FormField
                            label="Fotografía inicial"
                            htmlFor="equipo-foto"
                            error={errors.fotografiaInicial?.message}
                            className="mb-3"
                        >
                            <FileDropzone
                                id="equipo-foto"
                                inputKey={formResetKey}
                                fileName={fotoNombre}
                                onFileSelect={procesarFotografia}
                                hasError={Boolean(errors.fotografiaInicial)}
                            />
                        </FormField>

                    </div>
                </section>

                <section aria-labelledby="observaciones-section-title" className="mb-4 rounded-lg border border-gray-200 p-3 sm:p-4">
                    <h3 id="observaciones-section-title" className="mb-3 text-h3 text-primary">Observaciones</h3>
                    <FormField
                        label="Observaciones (opcional)"
                        htmlFor="equipo-observaciones"
                        error={errors.observaciones?.message}
                    >
                        <Textarea
                            id="equipo-observaciones"
                            rows={2}
                            hasError={Boolean(errors.observaciones)}
                            placeholder="Escribe aquí la información adicional que consideres importante."
                            {...register("observaciones")}
                        />
                    </FormField>
                </section>

                <div className="flex justify-end gap-3">
                    <Button
                        variant="secondary"
                        onClick={limpiarEstadoFormulario}
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || clientesCargando || clientes.length === 0}
                        className="w-full sm:w-auto"
                    >
                        {isSubmitting ? "Guardando..." : "Registrar equipo"}
                    </Button>
                </div>
            </form>
        </section>
    );
}