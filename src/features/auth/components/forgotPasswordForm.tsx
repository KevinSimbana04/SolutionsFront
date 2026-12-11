import { isAxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import { authService } from '../api/auth.Service';
import {
    forgotPasswordSchema,
    type ForgotPasswordFormData,
} from '../schemas/auth.schema';

export default function ForgotPasswordForm() {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { correo: '' },
    });

    const onSubmit = async (data: ForgotPasswordFormData) => {
        try {
            const response = await authService.solicitarRecuperacionContrasena(data);
            toast.success(response.mensaje);
            reset();
        } catch (error) {
            if (isAxiosError<{ mensaje?: string }>(error) && error.response?.data?.mensaje) {
                toast.error(error.response.data.mensaje);
            } else {
                toast.error('No se pudo solicitar la recuperación de contraseña.');
            }
        }
    };

    return (
        <div>
            <h1 className="text-h1 text-dark text-center">¿Olvidaste tu contraseña?</h1>
            <p className="text-footer text-gray-500 text-center mt-1 mb-8">
                Ingresa tu correo y te enviaremos un enlace para restablecerla.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-6">
                    <label className="block text-label text-dark mb-1">
                        Correo electrónico
                    </label>
                    <input
                        type="email"
                        placeholder="correo@ejemplo.com"
                        autoComplete="email"
                        className="w-full border-b border-gray-300 py-2 text-main text-dark placeholder:text-gray-400 focus:outline-none focus:border-primary transition-colors bg-transparent"
                        {...register('correo')}
                    />
                    {errors.correo && (
                        <span className="text-red-500 text-xs mt-1 block">
                            {errors.correo.message}
                        </span>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-6 py-2.5 px-4 bg-primary hover:bg-primary-hover disabled:bg-gray-400 text-white text-main font-medium rounded-lg transition-colors shadow-sm disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Enviando...' : 'Enviar enlace'}
                </button>
            </form>

            <div className="mt-6 text-center">
                <Link
                    to="/login"
                    className="text-sm text-primary hover:text-primary-hover font-medium"
                >
                    Volver a iniciar sesión
                </Link>
            </div>
        </div>
    );
}
