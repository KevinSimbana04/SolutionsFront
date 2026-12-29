import { CrudPageLayout } from '@/components/layout';
import OrderTable from '@/features/orders/components/orderTable';

export default function AdminOrdersPage() {
    return (
        <CrudPageLayout
            category="Gestión administrativa"
            title="Órdenes"
            description="Consulta y seguimiento de las órdenes de trabajo."
        >
            <OrderTable />
        </CrudPageLayout>
    );
}
