import { Link, useNavigate } from 'react-router-dom';
import { LuArrowLeft, LuHouse } from 'react-icons/lu';
import { HOME_ROUTE_BY_ROLE, ROUTES } from '@/app/router/routes.config';
import { BrandLogo, Button } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';

export default function NotFound() {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuthStore();

    const destinoInicio = isAuthenticated && user
        ? user.requiereCambioClave
            ? ROUTES.CONFIGURE_CREDENTIALS
            : HOME_ROUTE_BY_ROLE[user.role]
        : ROUTES.LOGIN;

    const textoDestino = isAuthenticated && user
        ? user.requiereCambioClave
            ? 'Configurar credenciales'
            : 'Ir al panel principal'
        : 'Ir a iniciar sesión';

    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-gray-50 p-4 font-sans sm:p-8">
            <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-10">
                <BrandLogo centered iconSize="sm" className="mb-6" />

                <p className="text-5xl font-bold text-primary">404</p>
                <h1 className="mt-3 text-h1 text-dark">Página no encontrada</h1>
                <p className="mt-2 text-main text-gray-500">
                    La ruta que intentas abrir no existe o fue movida.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button variant="secondary" onClick={() => navigate(-1)}>
                        <LuArrowLeft className="h-4 w-4" />
                        Volver atrás
                    </Button>
                    <Link
                        to={destinoInicio}
                        replace
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-main font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
                    >
                        <LuHouse className="h-4 w-4" />
                        {textoDestino}
                    </Link>
                </div>
            </section>
        </main>
    );
}
