import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { useAuthStore } from "@/store/authStore";
import { profileService } from "../api/profile.service";
import type {
    ChangePasswordRequest,
    ProfileResponse,
    ProfileUpdateRequest,
} from "../types/profile.types";

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ mensaje?: string; message?: string }>(error)) {
        return (
            error.response?.data?.mensaje ??
            error.response?.data?.message ??
            "No se pudo completar la operación."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "No se pudo completar la operación.";
}

function getDisplayName(profile: ProfileResponse): string {
    return [
        profile.nombres?.trim().split(/\s+/)[0],
        profile.apellidos?.trim().split(/\s+/)[0],
    ]
        .filter(Boolean)
        .join(" ");
}

export function useProfile(isOpen: boolean) {
    const [profile, setProfile] = useState<ProfileResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const updateAuthProfile = useAuthStore((state) => state.updateProfile);

    const loadProfile = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await profileService.obtenerPerfil();
            setProfile(response);
        } catch (loadError) {
            setError(getErrorMessage(loadError));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        const timeoutId = window.setTimeout(() => {
            void loadProfile();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [isOpen, loadProfile]);

    const updatePersonalInfo = useCallback(
        async (data: ProfileUpdateRequest): Promise<boolean> => {
            setIsUpdating(true);
            setError(null);

            try {
                const response = await profileService.actualizarPerfil(data);
                const fullName = [response.nombres, response.apellidos]
                    .map((part) => part?.trim() ?? "")
                    .filter(Boolean)
                    .join(" ");

                setProfile(response);
                updateAuthProfile({
                    id: response.usuarioId,
                    name: response.nombreUsuario,
                    fullName,
                    displayName: getDisplayName(response),
                    role: response.rol,
                });
                return true;
            } catch (updateError) {
                setError(getErrorMessage(updateError));
                return false;
            } finally {
                setIsUpdating(false);
            }
        },
        [updateAuthProfile],
    );

    const changePassword = useCallback(
        async (data: ChangePasswordRequest): Promise<boolean> => {
            setIsChangingPassword(true);
            setError(null);

            try {
                await profileService.cambiarContrasenia(data);
                return true;
            } catch (changeError) {
                setError(getErrorMessage(changeError));
                return false;
            } finally {
                setIsChangingPassword(false);
            }
        },
        [],
    );

    return {
        profile,
        isLoading,
        isUpdating,
        isChangingPassword,
        error,
        loadProfile,
        updatePersonalInfo,
        changePassword,
    };
}