import StatCard from "@/components/ui/StatCard";
import StatCardDouble from "@/components/ui/StatCardDouble";
import { formatCurrencyShort } from "@/lib/utils/formatters";

interface OverallInventoryProps {
  totalCategories: number;
  totalProducts: number;
  totalInventoryValue: number;
  lowStockCount: number;
  noStockCount: number;
}

export default function OverallInventory({
  totalCategories,
  totalProducts,
  totalInventoryValue,
  lowStockCount,
  noStockCount,
}: OverallInventoryProps) {
  return (
    <div className="bg-white shadow-md p-4 rounded-md">
      <h1 className="sm:text-lg tracking-wide pb-2">Inventario general</h1>
      <div className="flex flex-row justify-between gap-6">
        <StatCard
          title="Categorías"
          titleColor="text-blue-600"
          value={totalCategories}
          description="Total de categorías"
        />
        <StatCardDouble
          title="Productos"
          titleColor="text-yellow-700"
          valueA={totalProducts}
          descriptionA="Total de productos"
          valueB={formatCurrencyShort(totalInventoryValue)}
          descriptionB="Valor total"
        />
        <StatCardDouble
          title="Alertas de stock"
          titleColor="text-red-400"
          valueA={lowStockCount}
          descriptionA="Stock bajo"
          valueB={noStockCount}
          descriptionB="Agotados"
        />
      </div>
    </div>
  );
}
