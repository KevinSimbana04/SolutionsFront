import { useState } from 'react';
import { isAxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { authService } from '../api/auth.Service';
import {
    resetPasswordSchema,
    type ResetPasswordFormData,
} from '../schemas/auth.schema';

export default function ResetPasswordForm() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            nuevaContrasenia: '',
            confirmacionContrasenia: '',
        },
    });

    const onSubmit = async (data: ResetPasswordFormData) => {
        if (!token) {
            toast.error('El enlace de recuperación no contiene un token válido.');
            return;
        }

        try {
            const response = await authService.restablecerContrasena({
                token,
                ...data,
            });
            toast.success(response.mensaje);
            navigate('/login', { replace: true });
        } catch (error) {
            if (isAxiosError<{ mensaje?: string }>(error) && error.response?.data?.mensaje) {
                toast.error(error.response.data.mensaje);
            } else {
                toast.error('No se pudo restablecer la contraseña.');
            }
        }
    };

    if (!token) {
        return (
            <div className="text-center">
                <h1 className="text-h1 text-dark">Enlace inválido</h1>
                <p className="text-footer text-gray-500 mt-2 mb-8">
                    No se encontró el token de recuperación en el enlace.
                </p>
                <Link
                    to="/olvide-contrasena"
                    className="inline-block w-full py-2.5 px-4 bg-primary text-white font-medium rounded-lg hover:bg-primary-hover transition-colors"
                >
                    Solicitar un enlace nuevo
                </Link>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-h1 text-dark text-center">Restablecer contraseña</h1>
            <p className="text-footer text-gray-500 text-center mt-1 mb-8">
                Crea una contraseña nueva para tu cuenta.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-6">
                    <label className="block text-label text-dark mb-1">
                        Nueva contraseña
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mínimo 8 caracteres"
                            autoComplete="new-password"
                            className="w-full border-b border-gray-300 py-2 pr-10 text-main text-dark placeholder:text-gray-400 focus:outline-none focus:border-primary transition-colors bg-transparent"
                            {...register('nuevaContrasenia')}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-0 top-1/2 -translate-y-1/2 text-primary hover:text-primary-hover p-1"
                            tabIndex={-1}
                        >
                            {showPassword ? (
                                <FaRegEyeSlash className="w-4 h-4" />
                            ) : (
                                <FaRegEye className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                    {errors.nuevaContrasenia && (
                        <span className="text-red-500 text-xs mt-1 block">
                            {errors.nuevaContrasenia.message}
                        </span>
                    )}
                </div>

                <div className="mb-6">
                    <label className="block text-label text-dark mb-1">
                        Confirmar nueva contraseña
                    </label>
                    <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className="w-full border-b border-gray-300 py-2 text-main text-dark placeholder:text-gray-400 focus:outline-none focus:border-primary transition-colors bg-transparent"
                        {...register('confirmacionContrasenia')}
                    />
                    {errors.confirmacionContrasenia && (
                        <span className="text-red-500 text-xs mt-1 block">
                            {errors.confirmacionContrasenia.message}
                        </span>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-6 py-2.5 px-4 bg-primary hover:bg-primary-hover disabled:bg-gray-400 text-white text-main font-medium rounded-lg transition-colors shadow-sm disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Restableciendo...' : 'Restablecer contraseña'}
                </button>
            </form>
        </div>
    );
}
