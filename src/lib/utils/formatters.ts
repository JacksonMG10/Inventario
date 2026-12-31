/**
 * Formatea un número o string en pesos colombianos (COP) sin decimales.
 * Retorna "$ 0" si la entrada no es válida o no es finita.
 */
export function formatCurrency(amount: number | string): string {
  const numericAmount =
    typeof amount === "string" ? Number(amount.replace(/[^\d.-]/g, "")) : amount;

  if (typeof numericAmount !== "number" || !Number.isFinite(numericAmount)) {
    return "$ 0";
  }

  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numericAmount);
}

/**
 * Formatea un monto grande en COP compacto (útil para tarjetas o gráficos).
 */
export function formatCurrencyShort(amount: number | string): string {
  const numericAmount =
    typeof amount === "string" ? Number(amount.replace(/[^\d.-]/g, "")) : amount;

  if (typeof numericAmount !== "number" || !Number.isFinite(numericAmount)) {
    return "$ 0";
  }

  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

/**
 * Normaliza un teléfono para almacenamiento en base de datos (prefijo 57 para Colombia).
 */
export function sanitizePhoneNumber(phone: string): string {
  if (!phone) return "";

  let cleaned = phone.replace(/\D/g, "");
  if (!cleaned) return "";

  if (cleaned.startsWith("0057")) {
    cleaned = cleaned.slice(2);
  }

  if (cleaned.startsWith("3") && cleaned.length === 10) {
    return `57${cleaned}`;
  }

  if (cleaned.startsWith("57")) {
    return cleaned;
  }

  return cleaned;
}

/**
 * Formatea un teléfono almacenado para mostrar en la UI (+57 para Colombia, +1 para EE. UU.).
 */
export function formatDisplayPhoneNumber(
  phone: string | number | null | undefined
): string {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) return "-";

  if (digits.startsWith("57") && digits.length >= 12) {
    const local = digits.slice(2);
    return `+57 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }

  if (digits.startsWith("1") && digits.length === 11) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }

  return `+${digits}`;
}

/**
 * Asegura que una URL tenga protocolo http:// o https://.
 */
export function formatPurchaseLink(url: string | null | undefined): string {
  if (!url) return "#";

  const trimmed = url.trim();
  if (!trimmed) return "#";

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

/**
 * Convierte un teléfono internacional de Colombia a formato local de 10 dígitos.
 * Ejemplo: "573001234567" -> "3001234567"
 */
export function formatToLocalPhone(
  phone: string | number | null | undefined
): string {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) return "";

  if (digits.startsWith("57") && digits.length > 10) {
    return digits.slice(2);
  }

  return digits;
}

/**
 * Formatea una cadena numérica con separadores de miles en es-CO.
 */
export function formatNumber(value: string): string {
  const rawValue = value.replace(/\D/g, "");
  if (rawValue === "") return "";
  return new Intl.NumberFormat("es-CO").format(Number(rawValue));
}

/**
 * Extrae "YYYY-MM-DD" para inputs de tipo date.
 */
export function formatDateForInput(
  dateString: string | null | undefined
): string {
  if (!dateString) return "";
  return dateString.split("T")[0];
}

/**
 * Etiqueta y color según cantidad de stock.
 */
export function getStockStatus(stock: number): {
  label: string;
  color: string;
} {
  if (stock === 0) return { label: "Agotado", color: "text-red-500" };
  if (stock < 10) return { label: "Stock bajo", color: "text-yellow-500" };
  return { label: "En stock", color: "text-green-500" };
}

/**
 * Clase de color según estado de orden.
 */
export function getOrderStatus(status: string): string {
  if (status === "Completed") return "text-green-600";
  if (status === "Shipped") return "text-blue-600";
  return "text-yellow-600";
}

/**
 * Etiqueta legible para entidades internas.
 */
export function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    product: "Producto",
    supplier: "Proveedor",
    customer: "Cliente",
    sale: "Factura",
    order: "Orden de compra",
  };

  return labels[type] || type;
}

/**
 * Clases Tailwind para badges de estado.
 */
export function getStatusColor(status: string): string {
  const styles: Record<string, string> = {
    Completed: "bg-green-100 text-green-700",
    Paid: "bg-green-100 text-green-700",
    Debt: "bg-red-100 text-red-700",
    Pending: "bg-orange-100 text-orange-700",
    Shipped: "bg-blue-100 text-blue-700",
    Processing: "bg-blue-100 text-blue-700",
    Cancelled: "bg-red-100 text-red-700",
    Failed: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
}

function parseDateSafe(date: string | Date): Date {
  if (date instanceof Date) return date;

  // Evita el desfase UTC -> -05 en fechas "YYYY-MM-DD"
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    return new Date(year, month, day);
  }

  return new Date(date);
}

/**
 * Formatea una fecha en español de Colombia (es-CO).
 */
export function formatDate(
  date: string | Date | null | undefined,
  includeTime: boolean = false
): string {
  if (!date) return "-";

  const d = parseDateSafe(date);
  if (Number.isNaN(d.getTime())) return "Fecha inválida";

  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Bogota",
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
    options.hour12 = false;
  }

  return new Intl.DateTimeFormat("es-CO", options).format(d);
}
