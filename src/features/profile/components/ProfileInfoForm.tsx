import { useEffect } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { LuLoaderCircle } from "react-icons/lu";
import {
    profileUpdateSchema,
    type ProfileUpdateFormData,
} from "../schema/profile.schema";
import type {
    ProfileResponse,
    ProfileUpdateRequest,
} from "../types/profile.types";

interface ProfileInfoFormProps {
    profile: ProfileResponse;
    isUpdating: boolean;
    onSubmit: (data: ProfileUpdateRequest) => Promise<boolean>;
}

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-main text-dark outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:bg-gray-100";

export default function ProfileInfoForm({
    profile,
    isUpdating,
    onSubmit,
}: ProfileInfoFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ProfileUpdateFormData>({
        resolver: zodResolver(profileUpdateSchema),
        defaultValues: {
            nombres: profile.nombres ?? "",
            apellidos: profile.apellidos ?? "",
            telefono: profile.telefono ?? "",
            direccion: profile.direccion ?? "",
        },
    });

    useEffect(() => {
        reset({
            nombres: profile.nombres ?? "",
            apellidos: profile.apellidos ?? "",
            telefono: profile.telefono ?? "",
            direccion: profile.direccion ?? "",
        });
    }, [profile, reset]);

    const submit = async (data: ProfileUpdateFormData) => {
        const wasUpdated = await onSubmit(data);
        if (wasUpdated) toast.success("Perfil actualizado correctamente.");
    };

    const isDisabled = isUpdating || isSubmitting;

    return (
        <form onSubmit={handleSubmit(submit)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Nombres"
                    error={errors.nombres?.message}
                    disabled={isDisabled}
                    maxLength={25}
                    inputProps={register("nombres", {
                        onChange: (event) => {
                            event.target.value =
                                event.target.value.replace(
                                    /[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g,
                                    "",
                                );
                        },
                    })}
                />
                <Field
                    label="Apellidos"
                    error={errors.apellidos?.message}
                    disabled={isDisabled}
                    maxLength={25}
                    inputProps={register("apellidos", {
                        onChange: (event) => {
                            event.target.value =
                                event.target.value.replace(
                                    /[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g,
                                    "",
                                );
                        },
                    })}
                />
            </div>

            <Field
                label="Teléfono"
                error={errors.telefono?.message}
                disabled={isDisabled}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                inputProps={register("telefono", {
                    onChange: (event) => {
                        event.target.value =
                            event.target.value.replace(/\D/g, "").slice(0, 10);
                    },
                })}
            />

            <div>
                <label
                    htmlFor="direccion"
                    className="mb-1 block text-label text-dark"
                >
                    Dirección
                </label>
                <textarea
                    id="direccion"
                    rows={3}
                    disabled={isDisabled}
                    className={`${inputClass} resize-none`}
                    maxLength={200}
                    {...register("direccion", {
                        onChange: (event) => {
                            event.target.value =
                                event.target.value.replace(
                                    /[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,#/-]/g,
                                    "",
                                );
                        },
                    })}
                />
                {errors.direccion && (
                    <p className="mt-1 text-footer text-red-600">
                        {errors.direccion.message}
                    </p>
                )}
            </div>

            <button
                type="submit"
                disabled={isDisabled}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-main font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-gray-400"
            >
                {isDisabled && (
                    <LuLoaderCircle
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                    />
                )}
                {isDisabled ? "Guardando..." : "Guardar cambios"}
            </button>
        </form>
    );
}

interface FieldProps {
    label: string;
    error?: string;
    disabled: boolean;
    inputMode?: "numeric";
    pattern?: string;
    maxLength?: number;
    inputProps: UseFormRegisterReturn;
}

function Field({
    label,
    error,
    disabled,
    inputMode,
    pattern,
    maxLength,
    inputProps,
}: FieldProps) {
    const fieldName = inputProps.name;

    return (
        <div>
            <label
                htmlFor={fieldName}
                className="mb-1 block text-label text-dark"
            >
                {label}
            </label>
            <input
                id={fieldName}
                type="text"
                disabled={disabled}
                inputMode={inputMode}
                pattern={pattern}
                maxLength={maxLength}
                className={inputClass}
                {...inputProps}
            />
            {error && (
                <p className="mt-1 text-footer text-red-600">{error}</p>
            )}
        </div>
    );
}