"use server";

import { createClientServer } from "@/lib/supabase/server";
import { StockAlert } from "@/lib/types";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";

export async function getLowStockNotifications() {
  const supabase = await createClientServer();

  try {
    const { data, error } = await supabase
      .from("products")
      .select("id, product_name, amount_stock, product_image")
      .lt("amount_stock", LOW_STOCK_THRESHOLD)
      .order("amount_stock", { ascending: true })
      .limit(20);

    if (error) {
      console.error("Error al obtener notificaciones:", error);
      return [];
    }

    return (data ?? []) as StockAlert[];
  } catch (error) {
    console.error("Error inesperado en getLowStockNotifications:", error);
    return [];
  }
}
