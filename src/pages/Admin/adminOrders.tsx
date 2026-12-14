import OrderTable from "@/features/orders/components/orderTable";
import PageHeader from "@/components/ui/PageHeader";

export default function AdminOrdersPage() {
    return (
        <div className="w-full space-y-8">
            <PageHeader
                category="Gestión administrativa"
                title="Órdenes"
                description="Consulta y seguimiento de las órdenes de trabajo."
            />
            <OrderTable />
        </div>
    );
}
