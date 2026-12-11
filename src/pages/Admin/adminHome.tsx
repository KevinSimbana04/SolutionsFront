import StatisticsDashboard from "@/features/statistics/components/StatisticsDashboard";

export default function AdminHomePage() {
    return (
        <StatisticsDashboard
            showFinancial={false}
            showOperational
            title="Panel general"
            description="Consulta el resumen operativo del taller."
        />
    );
}
