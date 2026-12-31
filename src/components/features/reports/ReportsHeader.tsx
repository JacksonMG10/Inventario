import DateRangeFilter from "@/components/features/reports/DateRangeFilter";

export default function ReportsHeader() {
  return (
    <div className="bg-white shadow-md p-6 rounded-xl w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Reportes financieros
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Resumen de tu desempeño financiero
          </p>
        </div>
        <div className="w-full md:w-auto">
          <DateRangeFilter />
        </div>
      </div>
    </div>
  );
}
