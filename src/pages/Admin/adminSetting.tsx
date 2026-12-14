import ParametrosForm from "@/features/parameter/components/parametroForm";
import PageHeader from "@/components/ui/PageHeader";

export default function AdminSetting() {
    return (
        <div className="w-full space-y-8">
            <PageHeader
                category="Gestión administrativa"
                title="Parámetros"
                description="Gestión de parámetros del sistema"
            />
            <ParametrosForm />
        </div>
    );
}