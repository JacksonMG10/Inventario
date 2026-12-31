/**
 * Formats a number or string into Colombian Peso currency format.
 * Returns "$ 0" if the input is invalid or NaN.
 */
export function formatCurrency(amount: number | string): string {
  const numericAmount =
    typeof amount === "string" ? parseFloat(amount) : amount;

  if (isNaN(numericAmount)) {
    return "$ 0";
  }

  const formatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return formatter.format(numericAmount);
}

/**
 * Formats a large number into a compact Colombian Peso string.
 * Useful for dashboards or charts where space is limited.
 */
export function formatCurrencyShort(amount: number | string): string {
  const numericAmount =
    typeof amount === "string" ? parseFloat(amount) : amount;

  if (isNaN(numericAmount)) {
    return "$ 0";
  }

  const formatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return formatter.format(numericAmount);
}

/**
 * Sanitizes a phone number string for database storage.
 * Removes symbols and standardizes the prefix to '57' (Colombia).
 */
export function sanitizePhoneNumber(phone: string): string {
  if (!phone) return "";

  const cleaned = phone.replace(/[()\s-]/g, "");

  if (cleaned.startsWith("+")) {
    return cleaned.substring(1);
  }

  // Celulares en Colombia suelen empezar por 3 y tener 10 dígitos
  if (cleaned.startsWith("3") && cleaned.length === 10) {
    return "57" + cleaned;
  }

  if (cleaned.startsWith("57")) {
    return cleaned;
  }

  return cleaned;
}

/**
 * Formats a stored phone number for UI display with international prefixes.
 * Handles specific formatting for Colombia (+57) and US (+1).
 */
export function formatDisplayPhoneNumber(
  phone: string | number | null
): string {
  const phoneStr = String(phone || "");

  if (phoneStr.startsWith("57")) {
    return `+57 ${phoneStr.substring(2)}`;
  }

  if (phoneStr.startsWith("1") && phoneStr.length === 11) {
    return `+1 (${phoneStr.substring(1, 4)}) ${phoneStr.substring(
      4,
      7
    )}-${phoneStr.substring(7)}`;
  }

  return `+${phoneStr}`;
}

/**
 * Ensures a URL string has a valid protocol prefix.
 * Defaults to "https://" if no protocol is present.
 */
export function formatPurchaseLink(url: string | null): string {
  if (!url) return "#";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `https://${url}`;
}

/**
 * Converts an international phone number format back to the local Colombian format.
 * Example: "573001234567" -> "3001234567"
 */
export function formatToLocalPhone(phone: string | number | null): string {
  const phoneStr = String(phone || "");

  if (phoneStr.startsWith("57")) {
    return phoneStr.substring(2);
  }

  return phoneStr;
}

/**
 * Formats a raw numeric string input into a human-readable number with separators.
 * Strips non-digit characters before formatting.
 */
export function formatNumber(value: string): string {
  const rawValue = value.replace(/\D/g, "");
  if (rawValue === "") return "";
  return new Intl.NumberFormat("es-CO").format(Number(rawValue));
}

/**
 * Extracts the "YYYY-MM-DD" date part from an ISO date string.
 * This format is required for HTML <input type="date"> values.
 */
export function formatDateForInput(
  dateString: string | null | undefined
): string {
  if (!dateString) return "";
  return dateString.split("T")[0];
}

/**
 * Determines the label and text color class based on stock quantity.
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
 * Returns the appropriate Tailwind CSS text color class based on the order status.
 */
export function getOrderStatus(status: string): string {
  if (status === "Completed") return "text-green-600";
  if (status === "Shipped") return "text-blue-600";
  return "text-yellow-600";
}

/**
 * Converts an internal entity type string into a human-readable display label.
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
 * Returns the appropriate Tailwind CSS class names for a status badge.
 */
export function getStatusColor(status: string): string {
  const styles: Record<string, string> = {
    Completed: "bg-green-100 text-green-700",
    Paid: "bg-green-100 text-green-700",
    Pending: "bg-orange-100 text-orange-700",
    Shipped: "bg-blue-100 text-blue-700",
    Processing: "bg-blue-100 text-blue-700",
    Cancelled: "bg-red-100 text-red-700",
    Failed: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
}

/**
 * Formats a date string or object into a standardized human-readable string in Spanish (Colombia).
 */
export function formatDate(
  date: string | Date | null | undefined,
  includeTime: boolean = false
): string {
  if (!date) return "-";

  const d = new Date(date);

  if (isNaN(d.getTime())) return "Fecha inválida";

  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
    options.hour12 = false;
  }

  return new Intl.DateTimeFormat("es-CO", options).format(d);
}
