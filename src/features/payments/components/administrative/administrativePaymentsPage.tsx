import { useCallback, useEffect, useState } from "react";

import { ordenService } from "@/features/orders/api/order.service";
import OrderDeliveryModal from "@/features/orders/components/OrderDeliveryModal";
import RegisterPaymentModal from "@/features/payments/components/RegisterPaymentModal";
import OrderPaymentsDetailModal from "@/features/payments/components/OrderPaymentsDetailModal";
import type { OrdenResponse, PaginaResponse } from "@/features/orders/types";
import { toast } from "react-toastify";
import { getErrorMessage } from "@/utils/error.utils";
import AdministrativePaymentsSearchForm from "./AdministrativePaymentsSearchForm";
import AdministrativePaymentsTable, { type AdministrativePaymentAction } from "./AdministrativePaymentsTable";

export default function AdministrativePaymentsPage() {
    const [orders, setOrders] = useState<PaginaResponse<OrdenResponse> | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [search, setSearch] = useState("");
    const [action, setAction] = useState<AdministrativePaymentAction | null>(null);

    const load = useCallback(async (term: string) => {
        setLoading(true);
        setLoadError(false);
        try {
            setOrders(await ordenService.consultarGlobalAdmin({
                busqueda: term || undefined,
                size: 50,
            }));
        } catch (error) {
            setLoadError(true);
            toast.error(getErrorMessage(error, "No se pudieron cargar las órdenes."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        ordenService.consultarGlobalAdmin({ size: 50 })
            .then((response) => {
                if (active) setOrders(response);
            })
            .catch((error: unknown) => {
                if (active) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, "No se pudieron cargar las órdenes."));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const reload = () => void load(search.trim());

    return (
        <section className="space-y-6">
            <header>
                <h1 className="text-h1">Pagos y entregas</h1>
                <p className="text-footer text-gray-500">
                    Gestiona abonos y entrega física de equipos.
                </p>
            </header>

            <AdministrativePaymentsSearchForm
                search={search}
                onSearchChange={setSearch}
                onSubmit={reload}
            />

            <AdministrativePaymentsTable
                orders={orders?.content ?? []}
                loading={loading}
                loadError={loadError}
                onAction={setAction}
                onRetry={reload}
            />

            {action?.mode === "detail" && (
                <OrderPaymentsDetailModal
                    ordenId={action.order.ordenId}
                    onClose={() => setAction(null)}
                    onChanged={reload}
                />
            )}
            {action?.mode === "register" && (
                <RegisterPaymentModal
                    ordenId={action.order.ordenId}
                    onClose={() => setAction(null)}
                    onSaved={() => {
                        setAction(null);
                        reload();
                    }}
                />
            )}
            {action?.mode === "delivery" && (
                <OrderDeliveryModal
                    ordenId={action.order.ordenId}
                    codigoOrden={action.order.codigo}
                    estadoOrden={action.order.estadoOrden}
                    onClose={() => setAction(null)}
                    onDelivered={() => {
                        setAction(null);
                        reload();
                    }}
                    onRegisterPayment={() => setAction({ order: action.order, mode: "register" })}
                />
            )}
        </section>
    );
}
