import { LuLogOut } from "react-icons/lu";
import { NavLink, useNavigate } from "react-router-dom";
import { NAVIGATION_SECTIONS, ROUTES } from "@/app/router/routes.config";
import { Avatar, BrandLogo } from "@/components/ui";
import { formatearRol } from "@/lib";
import { authService } from "@/features/auth/api/auth.service";
import { useAuthStore } from "@/store/authStore";

export default function AsideBar() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const fullName = user?.fullName || user?.name;
    const displayName = user?.displayName || fullName;

    const handleLogout = async () => {
        try {
            await authService.logout();
        } catch {
            // Si falla la petición al backend, se cierra la sesión local igualmente
        } finally {
            logout();
            navigate(ROUTES.LOGIN, { replace: true });
        }
    };

    const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
        `w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-main transition-colors ${isActive
            ? "bg-primary/10 text-primary font-medium"
            : "text-gray-600 hover:text-dark hover:bg-surface"
        }`;

    const userRole = user?.role;
    const visibleSections = NAVIGATION_SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((item) => userRole ? item.roles.includes(userRole) : false),
    })).filter((section) => section.items.length > 0);

    return (
        <aside className="sticky top-0 h-screen w-64 shrink-0 bg-white border-r border-gray-200 flex flex-col justify-between p-4 select-none overflow-y-auto">
            <div>
                <BrandLogo iconSize="sm" className="px-3 py-3 mb-6" />
                <nav className="space-y-6">
                    {visibleSections.map((section) => (
                        <div key={section.title}>
                            <h3 className="text-[11px] font-bold text-primary uppercase tracking-wider px-3 mb-2">
                                {section.title}
                            </h3>
                            <ul className="space-y-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <li key={item.to}>
                                            <NavLink to={item.to} className={navLinkClasses}>
                                                {({ isActive }) => (
                                                    <>
                                                        <div className="flex items-center gap-3">
                                                            <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-gray-400"}`} />
                                                            <span>{item.name}</span>
                                                        </div>
                                                        {item.badge !== undefined && (
                                                            <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded">
                                                                {item.badge}
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </NavLink>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>
            <div className="pt-4 border-t border-gray-200 flex items-center justify-between px-2">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar name={displayName} title={fullName || "Usuario"} />
                    <div className="flex min-w-0 flex-1 flex-col text-left">
                        <span
                            title={fullName || "Usuario"}
                            className="truncate whitespace-nowrap text-sm font-semibold leading-tight text-dark"
                        >
                            {displayName || "Usuario"}
                        </span>
                        <span className="truncate whitespace-nowrap text-xs leading-tight text-gray-400">
                            {formatearRol(user?.role)}
                        </span>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => void handleLogout()}
                    title="Cerrar sesión"
                    className="text-gray-400 hover:text-red-600 hover:bg-surface p-2 rounded-lg transition-colors cursor-pointer"
                >
                    <LuLogOut className="w-5 h-5" />
                </button>
            </div>
        </aside>
    );
}