"use client";

import { useState, useRef, useEffect } from "react";
import AddProduct from "@/components/features/inventory/AddProduct";
import ProductTable from "@/components/features/inventory/ProductTable";
import FilterDropdown, { DropdownOption } from "@/components/ui/FilterDropdown";
import { FilterIcon } from "@/components/icons/FilterIcon";

type SupplierOption = {
  id: string;
  supplier_name: string;
  contact_number: number;
};

const filterOptions: DropdownOption[] = [
  { label: "Todos", value: null },
  { label: "Disponible", value: "In-Stock" },
  { label: "Agotado", value: "Out of Stock" },
  { label: "Stock bajo", value: "Low Stock" },
];

export default function InventoryClientWrapper({
  suppliers,
}: {
  suppliers: SupplierOption[];
}) {
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  const [refreshKey, setRefreshKey] = useState(0);
  const triggerRefresh = () => {
    setRefreshKey((prevKey) => prevKey + 1);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    }

    if (isFilterOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFilterOpen]);

  return (
    <div className="bg-white shadow-md p-4 rounded-md">
      <div className="flex flex-row justify-between items-center">
        <h1 className="sm:text-lg tracking-wide">Productos</h1>
        <div className="flex flex-row gap-4 tracking-wide">
          <AddProduct suppliers={suppliers} onOrderChange={triggerRefresh} />
          <FilterDropdown
            label="Filtros"
            icon={<FilterIcon className="w-4 h-4 text-gray-600" />}
            options={filterOptions}
            onSelectFilter={setSelectedFilter}
          />
        </div>
      </div>
      <ProductTable
        selectedFilter={selectedFilter}
        refreshKey={refreshKey}
      />
    </div>
  );
}
