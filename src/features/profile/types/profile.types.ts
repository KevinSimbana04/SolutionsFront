import type { Rol } from "@/store/authStore";

export interface ProfileResponse {
    usuarioId: number;
    nombreUsuario: string;
    rol: Rol;
    nombres: string | null;
    apellidos: string | null;
    identificacion: string | null;
    correo: string | null;
    telefono: string | null;
    direccion: string | null;
    fotoUsuario: string | null;
}

export interface ProfileUpdateRequest {
    nombres: string;
    apellidos: string;
    telefono: string;
    direccion: string;
}

export interface ChangePasswordRequest {
    contraseniaActual: string;
    nuevaContrasenia: string;
    confirmacionContrasenia: string;
}

export interface MessageResponse {
    mensaje: string;
}