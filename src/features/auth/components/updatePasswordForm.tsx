import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { ROUTES } from '@/app/router/routes.config';
import { actualizarContraseniaSchema, type ActualizarContraseniaFormData } from '../schema/auth.schema';
import { authService } from '../api/auth.service';
import { FormField, PasswordInput } from '@/components/form';
import { Button, Input } from '@/components/ui';
import { getErrorMessage } from '@/lib';
import { useAuthStore } from '@/store/authStore';

export default function ActualizarContraseniaForm() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const [showNew, setShowNew] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ActualizarContraseniaFormData>({
        resolver: zodResolver(actualizarContraseniaSchema),
        defaultValues: {
            usuarioActual: user?.name || '',
            contraseniaActual: '',
            nuevaContrasenia: '',
            confirmarNuevaContrasenia: '',
        },
    });

    const onSubmit = async (data: ActualizarContraseniaFormData) => {
        try {
            const res = await authService.configurarCredenciales({
                usuarioActual: data.usuarioActual,
                contraseniaActual: data.contraseniaActual,
                nuevaContrasenia: data.nuevaContrasenia,
            });
            
            toast.success(res.mensaje || 'Credenciales actualizadas. Inicia sesión nuevamente.');
            logout();
            navigate(ROUTES.LOGIN, { replace: true });
        } catch (error) {
            toast.error(getErrorMessage(error, 'Ocurrió un error al actualizar las credenciales.'));
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <FormField
                    label="Usuario"
                    htmlFor="usuarioActual"
                    error={errors.usuarioActual?.message}
                    className="mb-6"
                >
                    <Input
                        id="usuarioActual"
                        variant="underline"
                        type="text"
                        placeholder="Ingresa tu usuario"
                        readOnly={Boolean(user?.name)}
                        autoComplete="username"
                        hasError={Boolean(errors.usuarioActual)}
                        {...register('usuarioActual')}
                    />
                </FormField>

                <FormField
                    label="Contraseña Temporal"
                    htmlFor="contraseniaActual"
                    error={errors.contraseniaActual?.message}
                    className="mb-6"
                >
                    <PasswordInput
                        id="contraseniaActual"
                        variant="underline"
                        hasError={Boolean(errors.contraseniaActual)}
                        {...register('contraseniaActual')}
                    />
                </FormField>

                <FormField
                    label="Nueva Contraseña"
                    htmlFor="nuevaContrasenia"
                    error={errors.nuevaContrasenia?.message}
                    className="mb-6"
                >
                    <PasswordInput
                        id="nuevaContrasenia"
                        variant="underline"
                        placeholder="Mínimo 8 caracteres"
                        hasError={Boolean(errors.nuevaContrasenia)}
                        visible={showNew}
                        onToggleVisibility={() => setShowNew((prev) => !prev)}
                        {...register('nuevaContrasenia')}
                    />
                </FormField>

                <FormField
                    label="Confirmar Nueva Contraseña"
                    htmlFor="confirmarNuevaContrasenia"
                    error={errors.confirmarNuevaContrasenia?.message}
                    className="mb-6"
                >
                    <PasswordInput
                        id="confirmarNuevaContrasenia"
                        variant="underline"
                        hasError={Boolean(errors.confirmarNuevaContrasenia)}
                        visible={showNew}
                        showToggle={false}
                        {...register('confirmarNuevaContrasenia')}
                    />
                </FormField>

                <Button type="submit" fullWidth disabled={isSubmitting} className="mt-6">
                    {isSubmitting ? 'Actualizando...' : 'Actualizar Credenciales'}
                </Button>
            </form>
        </div>
    );
}