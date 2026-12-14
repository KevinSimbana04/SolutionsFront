import { useState } from "react";
import { LuPlus, LuRefreshCw, LuTicketCheck } from "react-icons/lu";
import ModalShell from "@/components/ui/ModalShell";
import PageHeader from "@/components/ui/PageHeader";
import OrderForm from "@/features/orders/components/orderForm";
import OrderTable from "@/features/orders/components/orderTable";
import TicketOrderCreateModal from "@/features/orders/components/TicketOrderCreateModal";

export default function AdminisOrderPage() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showTicketModal, setShowTicketModal] = useState(false);

    return (
        <div className="w-full space-y-6">
            <PageHeader
                category="Gestión administrativa"
                title="Órdenes"
                description="Registra ingresos, administra presupuestos y haz seguimiento del taller."
                actions={
                    <>
                        <button
                            type="button"
                            onClick={() => setRefreshKey((key) => key + 1)}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-main font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                            Actualizar
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowTicketModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg border border-primary bg-white px-4 py-2.5 text-main font-medium text-primary shadow-sm transition-colors hover:bg-primary/5"
                        >
                            <LuTicketCheck className="h-4 w-4" aria-hidden="true" />
                            Registrar desde ticket
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-main font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
                        >
                            <LuPlus className="h-4 w-4" />
                            Nueva orden
                        </button>
                    </>
                }
            />

            <OrderTable refreshKey={refreshKey} />

            {showCreateModal && (
                <ModalShell
                    title="Registrar nueva orden de trabajo"
                    subtitle="Asigna cliente, equipo y técnico disponible."
                    onClose={() => setShowCreateModal(false)}
                >
                    <OrderForm
                        onCreated={() => {
                            setShowCreateModal(false);
                            setRefreshKey((key) => key + 1);
                        }}
                    />
                </ModalShell>
            )}

            {showTicketModal && (
                <TicketOrderCreateModal
                    onClose={() => setShowTicketModal(false)}
                    onCreated={() => {
                        setShowTicketModal(false);
                        setRefreshKey((key) => key + 1);
                    }}
                />
            )}
        </div>
    );
}