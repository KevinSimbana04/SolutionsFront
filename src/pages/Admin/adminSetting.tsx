import { CrudPageLayout } from '@/components/layout';
import ParametrosForm from '@/features/parameter/components/parameterForm';

export default function AdminSetting() {
    return (
        <CrudPageLayout
            category="Gestión administrativa"
            title="Parámetros"
            description="Gestión de parámetros del sistema"
        >
            <ParametrosForm />
        </CrudPageLayout>
    );
}
