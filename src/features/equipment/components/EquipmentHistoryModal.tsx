import { useEffect, useState } from "react";
import {
    LuCalendar,
    LuHistory,
    LuLoaderCircle,
    LuPackage,
    LuRotateCcw,
    LuShieldCheck,
    LuTriangle,
    LuWrench,
} from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import { extractErrorMessage } from "@/utils/error.utils";
import { formatearFecha } from "@/utils/date.utils";
import { equipoService } from "../api/equipment.service";
import type { EquipmentHistoryResponse } from "../types";

interface Props {
    equipoId: number;
    onClose: () => void;
}

type LoadState = "loading" | "ready" | "error";

export default function EquipmentHistoryModal({ equipoId, onClose }: Props) {
    const [history, setHistory] = useState<EquipmentHistoryResponse | null>(null);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let active = true;
        equipoService.consultarHistorialReparaciones(equipoId)
            .then((response) => {
                if (!active) return;
                setHistory(response);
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
    }, [equipoId, reloadKey]);

    const retry = () => {
        setLoadState("loading");
        setReloadKey((key) => key + 1);
    };

    return (
        <ModalShell
            title="Historial técnico del equipo"
            subtitle={history
                ? `${history.tipoEquipo} · ${history.numeroSerie}`
                : "Reparaciones finalizadas y garantías del equipo"}
            onClose={onClose}
            maxWidthClass="max-w-5xl"
        >
            {loadState === "loading" && (
                <div role="status" className="py-12 text-center">
                    <LuLoaderCircle className="mx-auto h-7 w-7 animate-spin text-primary" aria-hidden="true" />
                    <p className="mt-3 text-main text-gray-600">Cargando el historial del equipo...</p>
                </div>
            )}

            {loadState === "error" && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
                    <LuTriangle className="mx-auto h-7 w-7 text-red-600" aria-hidden="true" />
                    <p className="mt-3 text-h3 text-red-900">No se pudo cargar el historial</p>
                    <p className="mt-1 text-main text-red-800">Intenta actualizar la información del equipo.</p>
                    <button
                        type="button"
                        onClick={retry}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
                    >
                        <LuRotateCcw className="h-4 w-4" aria-hidden="true" />
                        Reintentar
                    </button>
                </div>
            )}

            {loadState === "ready" && history && (
                <>
                    <section className="mb-6 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                                <LuWrench className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-h3 text-dark">{history.tipoEquipo} · {history.marca} {history.modelo}</h3>
                                <dl className="mt-3 grid gap-3 text-main sm:grid-cols-2">
                                    <div>
                                        <dt className="text-footer text-gray-500">Número de serie</dt>
                                        <dd className="break-all font-medium text-dark">{history.numeroSerie}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-footer text-gray-500">Reparaciones finalizadas</dt>
                                        <dd className="font-medium text-dark">
                                            {history.reparacionesFinalizadas.length}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </section>

                    {history.reparacionesFinalizadas.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
                            <LuHistory className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
                            <h3 className="mt-3 text-h3 text-dark">Todavía no hay reparaciones finalizadas</h3>
                            <p className="mt-1 text-main text-gray-500">
                                El historial se actualizará cuando una orden de este equipo sea entregada.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {history.reparacionesFinalizadas.map((item) => (
                                <article key={item.ordenId} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/70 px-4 py-4 sm:px-5">
                                        <div>
                                            <p className="text-footer font-semibold uppercase tracking-wide text-primary">
                                                Orden {item.codigoOrden}
                                            </p>
                                            <div className="mt-1">
                                                <OrderStatusBadge estado={item.estadoOrden} />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-footer text-gray-600">
                                            <LuCalendar className="h-4 w-4 text-secondary" aria-hidden="true" />
                                            Entregado {formatearFecha(item.fechaEntrega)}
                                        </div>
                                    </div>

                                    <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[1fr_auto]">
                                        <div className="space-y-4">
                                            <dl className="grid gap-3 sm:grid-cols-2">
                                                <div>
                                                    <dt className="text-footer font-medium text-gray-500">Falla reportada</dt>
                                                    <dd className="mt-1 whitespace-pre-line text-main text-dark">{item.fallaReportada}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-footer font-medium text-gray-500">Diagnóstico aplicado</dt>
                                                    <dd className="mt-1 whitespace-pre-line text-main text-dark">{item.diagnosticoAplicado}</dd>
                                                </div>
                                            </dl>

                                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-footer text-gray-600">
                                                <span><b className="text-gray-700">Recepción:</b> {formatearFecha(item.fechaRecepcion)}</span>
                                                <span><b className="text-gray-700">Entrega:</b> {formatearFecha(item.fechaEntrega)}</span>
                                            </div>

                                            {item.repuestosSustituidos.length > 0 && (
                                                <div>
                                                    <p className="mb-2 flex items-center gap-2 text-footer font-semibold text-gray-600">
                                                        <LuPackage className="h-4 w-4 text-secondary" aria-hidden="true" />
                                                        Repuestos sustituidos
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {item.repuestosSustituidos.map((part, index) => (
                                                            <span
                                                                key={`${part}-${index}`}
                                                                className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-footer font-medium text-primary"
                                                            >
                                                                {part}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <aside className={`rounded-xl border p-4 lg:w-64 ${item.garantiaActiva ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
                                            <p className={`flex items-center gap-2 text-main font-semibold ${item.garantiaActiva ? "text-green-800" : "text-gray-700"}`}>
                                                <LuShieldCheck className="h-5 w-5" aria-hidden="true" />
                                                {item.garantiaActiva ? "Garantía activa" : "Garantía finalizada"}
                                            </p>
                                            <dl className="mt-3 space-y-2 text-footer">
                                                <div>
                                                    <dt className="text-gray-500">Vigencia hasta</dt>
                                                    <dd className="mt-0.5 font-semibold text-dark">{formatearFecha(item.fechaFinGarantia)}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-gray-500">Plazo aplicado</dt>
                                                    <dd className="mt-0.5 font-semibold text-dark">
                                                        {item.diasGarantia} {item.diasGarantia === 1 ? "día hábil" : "días hábiles"}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </aside>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}
        </ModalShell>
    );
}
