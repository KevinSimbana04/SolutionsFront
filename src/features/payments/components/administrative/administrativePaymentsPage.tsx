import { useCallback, useEffect, useState } from "react";

import PageHeader from "@/components/ui/PageHeader";
import { ordenService } from "@/features/orders/api/order.service";
import OrderDeliveryModal from "@/features/orders/components/OrderDeliveryModal";
import RegisterPaymentModal from "@/features/payments/components/RegisterPaymentModal";
import OrderPaymentsDetailModal from "@/features/payments/components/OrderPaymentsDetailModal";
import type { OrdenResponse, PaginaResponse } from "@/features/orders/types";
import { toast } from "react-toastify";
import { getErrorMessage } from "@/utils/error.utils";
import AdministrativePaymentsTable, { type AdministrativePaymentAction } from "./AdministrativePaymentsTable";

export default function AdministrativePaymentsPage() {
    const [orders, setOrders] = useState<PaginaResponse<OrdenResponse> | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(0);
    const [action, setAction] = useState<AdministrativePaymentAction | null>(null);

    const load = useCallback(async (term: string, requestedPage: number) => {
        setLoading(true);
        setLoadError(false);
        try {
            setOrders(await ordenService.consultarGlobalAdmin({
                busqueda: term || undefined,
                page: requestedPage,
                size: 10,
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
        ordenService.consultarGlobalAdmin({ page: 0, size: 10 })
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

    const reload = () => void load(appliedSearch, page);

    const handleSearch = (query: string) => {
        const term = query.trim();
        setAppliedSearch(term);
        setPage(0);
        void load(term, 0);
    };

    const handlePageChange = (requestedPage: number) => {
        setPage(requestedPage);
        void load(appliedSearch, requestedPage);
    };

    return (
        <section className="w-full space-y-6">
            <PageHeader
                category="Gestión administrativa"
                title="Pagos y entregas"
                description="Gestiona abonos y entrega física de equipos."
            />

            <AdministrativePaymentsTable
                orders={orders?.content ?? []}
                loading={loading}
                loadError={loadError}
                searchInput={searchInput}
                onSearchInputChange={setSearchInput}
                onSearch={handleSearch}
                page={orders?.number ?? page}
                totalPages={orders?.totalPages ?? 1}
                totalElements={orders?.totalElements ?? 0}
                onPageChange={handlePageChange}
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
