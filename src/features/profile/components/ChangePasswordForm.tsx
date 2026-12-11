import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
    LuEye,
    LuEyeOff,
    LuLoaderCircle,
} from "react-icons/lu";
import {
    changePasswordSchema,
    type ChangePasswordFormData,
} from "../schema/profile.schema";
import type { ChangePasswordRequest } from "../types/profile.types";

interface ChangePasswordFormProps {
    isChangingPassword: boolean;
    onSubmit: (data: ChangePasswordRequest) => Promise<boolean>;
}

export default function ChangePasswordForm({
    isChangingPassword,
    onSubmit,
}: ChangePasswordFormProps) {
    const [visibleFields, setVisibleFields] = useState<
        Record<string, boolean>
    >({});
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordFormData>({
        resolver: zodResolver(changePasswordSchema),
    });

    const submit = async (data: ChangePasswordFormData) => {
        const wasChanged = await onSubmit(data);
        if (wasChanged) {
            reset();
            toast.success("Contraseña actualizada correctamente.");
        }
    };

    const toggleVisibility = (fieldName: string) => {
        setVisibleFields((current) => ({
            ...current,
            [fieldName]: !current[fieldName],
        }));
    };

    const isDisabled = isChangingPassword || isSubmitting;

    return (
        <form onSubmit={handleSubmit(submit)} className="space-y-5">
            <PasswordField
                label="Contraseña actual"
                fieldName="contraseniaActual"
                error={errors.contraseniaActual?.message}
                isVisible={visibleFields.contraseniaActual ?? false}
                disabled={isDisabled}
                inputProps={register("contraseniaActual")}
                onToggle={() => toggleVisibility("contraseniaActual")}
            />
            <PasswordField
                label="Nueva contraseña"
                fieldName="nuevaContrasenia"
                error={errors.nuevaContrasenia?.message}
                isVisible={visibleFields.nuevaContrasenia ?? false}
                disabled={isDisabled}
                inputProps={register("nuevaContrasenia")}
                onToggle={() => toggleVisibility("nuevaContrasenia")}
            />
            <PasswordField
                label="Confirmar nueva contraseña"
                fieldName="confirmacionContrasenia"
                error={errors.confirmacionContrasenia?.message}
                isVisible={visibleFields.confirmacionContrasenia ?? false}
                disabled={isDisabled}
                inputProps={register("confirmacionContrasenia")}
                onToggle={() =>
                    toggleVisibility("confirmacionContrasenia")
                }
            />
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
                {isDisabled ? "Actualizando..." : "Cambiar contraseña"}
            </button>
        </form>
    );
}

interface PasswordFieldProps {
    label: string;
    fieldName: string;
    error?: string;
    isVisible: boolean;
    disabled: boolean;
    inputProps: UseFormRegisterReturn;
    onToggle: () => void;
}

function PasswordField({
    label,
    fieldName,
    error,
    isVisible,
    disabled,
    inputProps,
    onToggle,
}: PasswordFieldProps) {
    return (
        <div>
            <label
                htmlFor={fieldName}
                className="mb-1 block text-label text-dark"
            >
                {label}
            </label>
            <div className="relative">
                <input
                    id={fieldName}
                    type={isVisible ? "text" : "password"}
                    disabled={disabled}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-main text-dark outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:bg-gray-100"
                    {...inputProps}
                />
                <button
                    type="button"
                    onClick={onToggle}
                    aria-label={
                        isVisible
                            ? `Ocultar ${label.toLowerCase()}`
                            : `Mostrar ${label.toLowerCase()}`
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-dark"
                >
                    {isVisible ? (
                        <LuEyeOff className="h-5 w-5" />
                    ) : (
                        <LuEye className="h-5 w-5" />
                    )}
                </button>
            </div>
            {error && (
                <p className="mt-1 text-footer text-red-600">{error}</p>
            )}
        </div>
    );
}