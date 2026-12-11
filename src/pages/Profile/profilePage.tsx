import {
    LuLoaderCircle,
    LuMail,
    LuShieldCheck,
    LuTriangleAlert,
    LuUserRound,
} from "react-icons/lu";
import { useProfile } from "@/features/profile/hooks/useProfile";
import ChangePasswordForm from "@/features/profile/components/ChangePasswordForm";
import ProfileInfoForm from "@/features/profile/components/ProfileInfoForm";
import { useAuthStore, type Rol } from "@/store/authStore";

const ROLE_GRADIENTS: Record<Rol, string> = {
    ADMINISTRADOR: "from-primary to-brand-blue-light",
    ADMINISTRATIVO: "from-secondary to-accent",
    TECNICO: "from-brand-blue-dark to-brand-blue",
    CLIENTE: "from-primary to-brand-blue-light",
};

export default function ProfilePage() {
    const sessionRole = useAuthStore((state) => state.user?.role);
    const {
        profile,
        isLoading,
        isUpdating,
        isChangingPassword,
        error,
        loadProfile,
        updatePersonalInfo,
        changePassword,
    } = useProfile(true);
    const role = sessionRole ?? profile?.rol ?? "CLIENTE";


    return (
        <section className="w-full space-y-6">
            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-footer text-red-700"
                >
                    <LuTriangleAlert
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                    />
                    <div className="flex-1">
                        <p>{error}</p>
                        {!profile && (
                            <button
                                type="button"
                                onClick={() => void loadProfile()}
                                className="mt-1 font-semibold underline"
                            >
                                Reintentar
                            </button>
                        )}
                    </div>
                </div>
            )}

            {isLoading ? (
                <div className="flex min-h-72 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm">
                    <div className="flex items-center">
                        <LuLoaderCircle
                            className="h-6 w-6 animate-spin text-primary"
                            aria-hidden="true"
                        />
                        <span className="ml-2 text-main">
                            Cargando perfil...
                        </span>
                    </div>
                </div>
            ) : profile ? (
                <>
                    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div
                            className={`h-24 bg-gradient-to-r ${ROLE_GRADIENTS[role]}`}
                        />
                        <div className="-mt-10 flex flex-col items-center px-6 pb-6 text-center sm:flex-row sm:items-end sm:text-left">
                            <ProfileAvatar profile={profile} />
                            <div className="mt-4 sm:mb-1 sm:ml-5 sm:mt-0">
                                <h2 className="text-h2 text-dark">
                                    {[profile.nombres, profile.apellidos]
                                        .filter(Boolean)
                                        .join(" ") || "Usuario"}
                                </h2>
                                <p className="mt-2 text-main text-gray-500">
                                    @{profile.nombreUsuario}
                                </p>
                            </div>
                            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-footer font-semibold text-primary sm:mb-1 sm:ml-auto sm:mt-0">
                                <LuShieldCheck
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                {formatRole(role)}
                            </span>
                        </div>
                    </section>

                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5">
                            <h2 className="text-h2 text-dark">
                                Datos de usuario
                            </h2>
                            <p className="mt-1 text-footer text-gray-500">
                                Información asociada a tu cuenta.
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <DetailItem
                                icon={LuUserRound}
                                label="Usuario"
                                value={profile.nombreUsuario}
                            />
                            <DetailItem
                                icon={LuShieldCheck}
                                label="Rol"
                                value={formatRole(role)}
                            />
                            <DetailItem
                                icon={LuUserRound}
                                label="Identificación"
                                value={profile.identificacion}
                            />
                            <DetailItem
                                icon={LuMail}
                                label="Correo"
                                value={profile.correo}
                            />
                        </div>
                    </section>

                    <div className="grid gap-6 xl:grid-cols-2">
                        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5">
                                <h2 className="text-h2 text-dark">
                                    Modificar datos personales
                                </h2>
                                <p className="mt-1 text-footer text-gray-500">
                                    Actualiza tus datos de contacto.
                                </p>
                            </div>
                            <ProfileInfoForm
                                profile={profile}
                                isUpdating={isUpdating}
                                onSubmit={updatePersonalInfo}
                            />
                        </section>

                        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-5">
                                <h2 className="text-h2 text-dark">
                                    Cambiar contraseña
                                </h2>
                                <p className="mt-1 text-footer text-gray-500">
                                    Mantén tu cuenta protegida con una contraseña segura.
                                </p>
                            </div>
                            <ChangePasswordForm
                                isChangingPassword={isChangingPassword}
                                onSubmit={changePassword}
                            />
                        </section>
                    </div>
                </>
            ) : (
                <p className="py-10 text-center text-main text-gray-500">
                    No se pudo cargar el perfil.
                </p>
            )}
        </section>
    );
}

interface ProfileAvatarProps {
    profile: {
        nombres: string | null;
        apellidos: string | null;
        fotoUsuario: string | null;
    };
}

function ProfileAvatar({ profile }: ProfileAvatarProps) {
    const initials = `${profile.nombres?.charAt(0) ?? ""}${profile.apellidos?.charAt(0) ?? ""}`.toUpperCase();

    return (
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-primary text-h1 text-white shadow-md">
            {profile.fotoUsuario ? (
                <img
                    src={profile.fotoUsuario}
                    alt={`Foto de ${[profile.nombres, profile.apellidos].filter(Boolean).join(" ") || "usuario"}`}
                    className="h-full w-full object-cover"
                />
            ) : (
                <span aria-label="Iniciales del usuario">{initials}</span>
            )}
        </div>
    );
}

interface DetailItemProps {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string | null;
}

function DetailItem({ icon: Icon, label, value }: DetailItemProps) {
    return (
        <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-4">
            <span className="rounded-lg bg-primary/10 p-2 text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="text-footer text-gray-500">{label}</p>
                <p className="mt-1 break-words text-main font-medium text-dark">
                    {value || "No registrado"}
                </p>
            </div>
        </div>
    );
}

function formatRole(role: string): string {
    return role
        .toLocaleLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
        .join(" ");
}
