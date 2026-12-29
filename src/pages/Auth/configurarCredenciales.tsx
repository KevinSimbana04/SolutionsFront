import { AuthCardLayout } from '@/components/layout';
import ActualizarContraseniaForm from '@/features/auth/components/updatePasswordForm';

export default function ConfigurarCredencialesPage() {
    return (
        <AuthCardLayout>
            <ActualizarContraseniaForm />
        </AuthCardLayout>
    );
}
