"use server";

import { revalidatePath } from "next/cache";
import { createClientServer } from "@/lib/supabase/server";
import { FormState, SaleItemState, SalesStatsData } from "@/lib/types";

export async function insertSale(
  previousState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, message: "Usuario no autenticado." };

  const customer_id = Number(formData.get("customer_id")) || 1;
  const payment_method = formData.get("payment_method") as string;
  const payment_status = formData.get("payment_status") as string;
  const sale_date = formData.get("sale_date") as string;
  const notes = formData.get("notes") as string;
  const itemsJSON = formData.get("items") as string;

  let items: { product_id: number; quantity: number }[];
  try {
    const parsed = JSON.parse(itemsJSON);
    if (!Array.isArray(parsed)) {
      return {
        success: false,
        message: "Los datos de los ítems son inválidos.",
      };
    }

    items = parsed.map((item: SaleItemState) => ({
      product_id: Number.parseInt(String(item.product_id), 10),
      quantity: Number.parseInt(String(item.quantity), 10),
    }));

    if (items.length === 0) {
      return { success: false, message: "El carrito está vacío." };
    }

    if (
      items.some(
        (item) =>
          Number.isNaN(item.product_id) ||
          Number.isNaN(item.quantity) ||
          item.quantity <= 0
      )
    ) {
      return {
        success: false,
        message: "Los datos de los ítems son inválidos.",
      };
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    return { success: false, message: "Los datos de los ítems son inválidos." };
  }

  const { error } = await supabase.rpc("create_new_sale", {
    p_user_id: user.id,
    p_customer_id: customer_id,
    p_payment_method: payment_method,
    p_payment_status: payment_status,
    p_sale_date: sale_date || new Date().toISOString(),
    p_notes: notes,
    p_items: items,
  });

  if (error) {
    console.error("Error RPC de venta:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/sales");
  revalidatePath("/inventory");
  return { success: true, message: "¡Venta registrada con éxito!" };
}

export async function updateSale(
  previousState: FormState | null,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();
  const id = Number(formData.get("sale_id"));
  const payment_status = formData.get("payment_status") as string;
  const payment_method = formData.get("payment_method") as string;
  const sale_date = formData.get("sale_date") as string;

  if (!id) {
    return { success: false, message: "ID de venta inválido." };
  }

  const { error } = await supabase
    .from("sales")
    .update({
      payment_status,
      payment_method,
      sale_date: sale_date || null,
    })
    .eq("id", id);

  if (error) {
    console.error("Error al actualizar venta:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/sales");
  return { success: true, message: "Venta actualizada con éxito." };
}

export async function deleteSale(saleId: number): Promise<FormState> {
  const supabase = await createClientServer();

  const { data: sale, error: fetchError } = await supabase
    .from("sales")
    .select("payment_status")
    .eq("id", saleId)
    .single();

  if (fetchError || !sale) {
    return { success: false, message: "No se pudo encontrar la venta." };
  }

  if (sale.payment_status === "Paid") {
    return {
      success: false,
      message: "No se puede eliminar una venta pagada.",
    };
  }

  const { error: deleteError } = await supabase
    .from("sales")
    .delete()
    .eq("id", saleId);

  if (deleteError) {
    console.error("Error al eliminar venta:", deleteError.message);
    return { success: false, message: deleteError.message };
  }

  revalidatePath("/sales");
  revalidatePath("/inventory");
  return {
    success: true,
    message: "Venta eliminada y stock restaurado.",
  };
}

export async function getPaginatedSales(
  page: number,
  pageSize: number,
  statusFilter: string | null,
  methodFilter: string | null,
  searchQuery?: string
) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const supabase = await createClientServer();

  let query = supabase
    .from("sales")
    .select(
      `
      id, invoice_code, total_amount, payment_method, payment_status, sale_date,
      customer:customers ( name ),
      items:sales_items (
        quantity, price_at_sale,
        product:products ( product_name, product_type, product_category )
      )
    `,
      { count: "exact" }
    )
    .range(from, to)
    .order("invoice_code", { ascending: false });

  if (statusFilter) {
    query = query.eq("payment_status", statusFilter);
  }

  if (methodFilter) {
    query = query.eq("payment_method", methodFilter);
  }

  if (searchQuery) {
    query = query.ilike("invoice_code", `%${searchQuery}%`);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return { data, total: count ?? 0 };
}

export async function getOverallSalesStats(): Promise<SalesStatsData | null> {
  const supabase = await createClientServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .rpc("get_overall_sales_stats", {
      p_user_id: user.id,
    })
    .single<SalesStatsData>();

  if (error) {
    console.error(
      "Error al obtener estadísticas de ventas (RPC):",
      error.message
    );
    return null;
  }

  return data;
}
