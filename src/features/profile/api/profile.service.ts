import { apiClient } from "@/lib/axios";
import type {
    ChangePasswordRequest,
    MessageResponse,
    ProfileResponse,
    ProfileUpdateRequest,
} from "../types/profile.types";

export const profileService = {
    obtenerPerfil: async (): Promise<ProfileResponse> => {
        const response = await apiClient.get<ProfileResponse>("/perfil");
        return response.data;
    },

    actualizarPerfil: async (
        data: ProfileUpdateRequest,
    ): Promise<ProfileResponse> => {
        const response = await apiClient.put<ProfileResponse>("/perfil", data);
        return response.data;
    },

    cambiarContrasenia: async (
        data: ChangePasswordRequest,
    ): Promise<MessageResponse> => {
        const response = await apiClient.patch<MessageResponse>(
            "/perfil/cambiar-clave",
            data,
        );
        return response.data;
    },
};