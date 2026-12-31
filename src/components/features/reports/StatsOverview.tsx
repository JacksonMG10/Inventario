import StatCard from "@/components/ui/StatCard";
import { formatCurrency } from "@/lib/utils/formatters";
import { FinancialSummary } from "@/lib/types";

interface StatsOverviewProps {
  summary: FinancialSummary;
}

export default function StatsOverview({ summary }: StatsOverviewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-white shadow-md p-6 rounded-xl w-full">
      <StatCard
        title="Ingresos brutos"
        value={formatCurrency(summary.totalRevenue)}
        description="Ventas totales en el período"
        titleColor="text-blue-600"
      />
      <StatCard
        title="Costo de ventas"
        value={formatCurrency(summary.totalCost)}
        description="Costo de mercancía vendida"
        titleColor="text-red-500"
      />
      <StatCard
        title="Utilidad neta"
        value={formatCurrency(summary.grossProfit)}
        description="Ingresos - Costo"
        titleColor="text-green-600"
      />
      <StatCard
        title="Margen de utilidad"
        value={`${summary.marginPercent.toFixed(1)}%`}
        description="Índice de rentabilidad"
        titleColor="text-purple-600"
      />
    </div>
  );
}
