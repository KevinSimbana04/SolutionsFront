import { useEffect, useState } from "react";
import {
    LuHistory,
    LuLoaderCircle,
    LuRefreshCw,
    LuTriangle,
    LuWrench,
} from "react-icons/lu";
import { toast } from "react-toastify";

import EquipmentHistoryModal from "@/features/equipment/components/EquipmentHistoryModal";
import { extractErrorMessage } from "@/utils/error.utils";
import { equipoService } from "@/features/equipment/api/equipment.service";
import type { EquipoResponse } from "@/features/equipment/types";

type LoadState = "loading" | "ready" | "error";

export default function CustomerEquipmentsPage() {
    const [equipos, setEquipos] = useState<EquipoResponse[]>([]);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [reloadKey, setReloadKey] = useState(0);
    const [selected, setSelected] = useState<EquipoResponse | null>(null);

    useEffect(() => {
        let active = true;
        equipoService.listarMisEquipos()
            .then((response) => {
                if (!active) return;
                setEquipos(response);
                setLoadState("ready");
            })
            .catch((error: unknown) => {
                if (!active) return;
                setLoadState("error");
                toast.error(extractErrorMessage(error));
            });
        return () => {
            active = false;
        };
    }, [reloadKey]);

    const retry = () => {
        setLoadState("loading");
        setReloadKey((key) => key + 1);
    };

    return (
        <section className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
                        <LuWrench className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                        <h1 className="text-h1 text-dark">Mis equipos</h1>
                        <p className="mt-1 text-main text-gray-500">
                            Consulta tus dispositivos y el historial de reparaciones finalizadas.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={retry}
                    disabled={loadState === "loading"}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-main font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LuRefreshCw className={`h-4 w-4 ${loadState === "loading" ? "animate-spin" : ""}`} aria-hidden="true" />
                    Actualizar
                </button>
            </header>

            {loadState === "loading" && (
                <div role="status" className="rounded-2xl border border-gray-100 bg-white py-12 text-center shadow-sm">
                    <LuLoaderCircle className="mx-auto h-7 w-7 animate-spin text-primary" aria-hidden="true" />
                    <p className="mt-3 text-main text-gray-600">Cargando tus equipos...</p>
                </div>
            )}

            {loadState === "error" && (
                <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <LuTriangle className="mx-auto h-7 w-7 text-red-600" aria-hidden="true" />
                    <p className="mt-3 text-h3 text-red-900">No se pudieron cargar tus equipos</p>
                    <p className="mt-1 text-main text-red-800">Comprueba tu conexión e inténtalo de nuevo.</p>
                    <button
                        type="button"
                        onClick={retry}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
                    >
                        <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                        Reintentar
                    </button>
                </div>
            )}

            {loadState === "ready" && equipos.length === 0 && (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                    <LuWrench className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
                    <h2 className="mt-3 text-h3 text-dark">Aún no tienes equipos registrados</h2>
                    <p className="mt-1 text-main text-gray-500">
                        Los equipos asociados a tu cuenta aparecerán aquí.
                    </p>
                </div>
            )}

            {loadState === "ready" && equipos.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {equipos.map((equipo) => (
                        <article key={equipo.equipoId} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                            <div className="flex items-start gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-primary">
                                    <LuWrench className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-footer font-semibold uppercase tracking-wide text-primary">{equipo.tipoEquipo}</p>
                                    <h2 className="mt-0.5 break-words text-h3 text-dark">{equipo.marca} {equipo.modelo}</h2>
                                </div>
                            </div>

                            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3.5 text-main">
                                <div className="min-w-0">
                                    <dt className="text-footer text-gray-500">Número de serie</dt>
                                    <dd className="mt-0.5 break-all font-medium text-dark">{equipo.numeroSerie || "No registrado"}</dd>
                                </div>
                                <div>
                                    <dt className="text-footer text-gray-500">Color</dt>
                                    <dd className="mt-0.5 font-medium text-dark">{equipo.color || "No especificado"}</dd>
                                </div>
                            </dl>

                            <button
                                type="button"
                                onClick={() => setSelected(equipo)}
                                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary px-4 py-2.5 text-main font-semibold text-primary transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
                            >
                                <LuHistory className="h-4 w-4" aria-hidden="true" />
                                Ver historial técnico
                            </button>
                        </article>
                    ))}
                </div>
            )}

            {selected && (
                <EquipmentHistoryModal
                    equipoId={selected.equipoId}
                    onClose={() => setSelected(null)}
                />
            )}
        </section>
    );
}
