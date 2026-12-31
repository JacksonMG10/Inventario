import StatCard from "@/components/ui/StatCard";
import { formatCurrencyShort } from "@/lib/utils/formatters";

interface OverallSalesProps {
  totalRevenue: number;
  totalProfit: number;
  totalTransactions: number;
  todayRevenue: number;
}

export default function OverallSales({
  totalRevenue,
  totalProfit,
  totalTransactions,
  todayRevenue,
}: OverallSalesProps) {
  return (
    <div className="bg-white shadow-md p-4 rounded-md">
      <h1 className="sm:text-lg tracking-wide pb-2">Resumen de ventas</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-3">
        <StatCard
          title="Ingresos totales"
          titleColor="text-blue-600"
          value={formatCurrencyShort(totalRevenue)}
          description="Ingresos brutos históricos"
        />
        <StatCard
          title="Utilidad total"
          titleColor="text-green-600"
          value={formatCurrencyShort(totalProfit)}
          description="Utilidad neta histórica"
        />
        <StatCard
          title="Transacciones"
          titleColor="text-yellow-600"
          value={totalTransactions}
          description="Total de ventas realizadas"
        />
        <StatCard
          title="Rendimiento de hoy"
          titleColor="text-indigo-600"
          value={formatCurrencyShort(todayRevenue)}
          description="Ingresos de hoy"
        />
      </div>
    </div>
  );
}
