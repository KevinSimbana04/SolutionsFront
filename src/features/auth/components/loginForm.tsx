import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { HOME_ROUTE_BY_ROLE, ROUTES } from '@/app/router/routes.config';
import { loginSchema, type LoginFormData } from '../schema/auth.schema';
import { authService } from '../api/auth.service';
import { FormField, PasswordInput } from '@/components/form';
import { Button, Input } from '@/components/ui';
import { getErrorMessage, sanitizarUsuario } from '@/lib';
import { useAuthStore } from '@/store/authStore';

export function LoginForm() {
  const loginStore = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { userName: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await authService.login(data);
      const nombreCompleto = [response.nombres, response.apellidos]
        .map((parte) => parte?.trim())
        .filter((parte): parte is string => Boolean(parte))
        .join(' ')
        .trim();
      const nombreCorto = [
        response.nombres?.trim().split(/\s+/)[0],
        response.apellidos?.trim().split(/\s+/)[0],
      ]
        .filter((parte): parte is string => Boolean(parte))
        .join(' ');

      const user = {
        name: response.nombreUsuario,
        ...(nombreCompleto ? { fullName: nombreCompleto } : {}),
        ...(nombreCorto ? { displayName: nombreCorto } : {}),
        role: response.rol,
        requiereCambioClave: response.requiereCambioClave
      };
      loginStore(user, response.token);

      if (response.requiereCambioClave) {
        toast.info(response.mensaje);
        navigate(ROUTES.CONFIGURE_CREDENTIALS, { replace: true });
        return;
      }

      toast.success(response.mensaje || `¡Bienvenido, ${response.nombreUsuario}!`);

      const destino = HOME_ROUTE_BY_ROLE[response.rol] || ROUTES.LOGIN;
      navigate(destino, { replace: true });

    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo conectar con el servidor.'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField
        label="Usuario"
        htmlFor="login-userName"
        error={errors.userName?.message}
        className="mb-6"
      >
        <Input
          id="login-userName"
          variant="underline"
          type="text"
          placeholder="Ingresa tu usuario"
          maxLength={50}
          autoComplete="username"
          hasError={Boolean(errors.userName)}
          {...register('userName', {
            onChange: (event) => {
              event.target.value = sanitizarUsuario(event.target.value);
            },
          })}
        />
      </FormField>

      <FormField
        label="Contraseña"
        htmlFor="login-password"
        error={errors.password?.message}
        className="mb-6"
      >
        <PasswordInput
          id="login-password"
          variant="underline"
          placeholder="Ingresa tu contraseña"
          hasError={Boolean(errors.password)}
          {...register('password')}
        />
      </FormField>

      <Button type="submit" fullWidth disabled={isSubmitting} className="mt-6">
        {isSubmitting ? 'Iniciando...' : 'Iniciar sesión'}
      </Button>
    </form>
  );
}