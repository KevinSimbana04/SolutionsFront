import { useState } from "react";
import { LuRefreshCw } from "react-icons/lu";

import PageHeader from "@/components/ui/PageHeader";
import TechnicalFinishedList from "@/features/orders/components/technicalOrder/technicalFinishedList";

export default function TechnicalFinishedOrders() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="w-full space-y-8">
            <PageHeader
                category="Taller técnico"
                title="Órdenes finalizadas"
                description="Consulta el cierre y el trabajo realizado."
                actions={
                    <button
                        type="button"
                        onClick={() => setRefreshKey((key) => key + 1)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-main font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                    >
                        <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                        Actualizar
                    </button>
                }
            />
            <TechnicalFinishedList refreshKey={refreshKey} />
        </div>
    );
}