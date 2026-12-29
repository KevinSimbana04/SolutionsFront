import { AuthSplitLayout } from '@/components/layout';
import { LoginForm } from '@/features/auth/components/loginForm';

export default function Login() {
  return (
    <AuthSplitLayout
      title="Iniciar sesión"
      description="Ingresa tus datos para continuar en tu cuenta."
    >
      <LoginForm />
    </AuthSplitLayout>
  );
}
