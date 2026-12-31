"use server";

import { createClientServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  FormState,
  OrderItem,
  OrderItemState,
  OrderStatsData,
} from "@/lib/types";

export async function insertOrder(
  previousState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, message: "Usuario no autenticado." };

  const supplier_id = Number(formData.get("supplier_id"));
  const status = formData.get("status") as string;
  const expected_delivery_date = formData.get(
    "expected_delivery_date"
  ) as string;
  const itemsJSON = formData.get("items") as string;

  let rpcItems: {
    product_id: number;
    product_name: string;
    quantity: number;
    cost_per_item: number;
  }[];

  try {
    const parsedItems = JSON.parse(itemsJSON);
    if (!Array.isArray(parsedItems)) {
      return {
        success: false,
        message: "Los ítems de la orden son inválidos.",
      };
    }

    rpcItems = parsedItems.map(
      (item: OrderItemState & { product_name?: string }) => ({
        product_id: Number.parseInt(String(item.product_id), 10),
        product_name: item.product_name ?? "",
        quantity: Number.parseInt(String(item.quantity), 10),
        cost_per_item: Number.parseFloat(String(item.cost_per_item)),
      })
    );
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err: unknown) {
    return { success: false, message: "Los ítems de la orden son inválidos." };
  }

  const total_cost = rpcItems.reduce(
    (acc, item) => acc + item.quantity * item.cost_per_item,
    0
  );

  const { data: newOrderId, error } = await supabase.rpc(
    "create_new_purchase_order",
    {
      p_supplier_id: supplier_id,
      p_status: status,
      p_expected_delivery_date: expected_delivery_date || null,
      p_total_cost: total_cost,
      p_user_id: user.id,
      p_items: rpcItems as unknown as OrderItem[],
    }
  );

  if (error) {
    console.error("Error RPC (create_new_purchase_order):", error.message);
    return {
      success: false,
      message: `No se pudo crear la orden: ${error.message}`,
    };
  }

  revalidatePath("/orders");
  revalidatePath("/inventory");
  return {
    success: true,
    message: `¡Orden #${newOrderId} creada con éxito!`,
  };
}

export async function updateOrder(
  previousState: FormState | null,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();

  const id = Number(formData.get("order_id"));
  const newStatus = formData.get("status") as string;
  const newDate = formData.get("expected_delivery_date") as string;

  if (!id || !newStatus) {
    return { success: false, message: "Datos inválidos." };
  }

  if (newStatus === "Completed") {
    const { error: rpcError } = await supabase.rpc("complete_purchase_order", {
      p_order_id: id,
    });

    if (rpcError) {
      console.error("Error RPC (complete_purchase_order):", rpcError.message);
      return { success: false, message: rpcError.message };
    }
  } else {
    const { error } = await supabase
      .from("orders")
      .update({
        status: newStatus,
        expected_delivery_date: newDate || null,
      })
      .eq("id", id);
    if (error) {
      console.error("Error al actualizar orden:", error.message);
      return { success: false, message: error.message };
    }
  }

  revalidatePath("/orders");
  revalidatePath("/inventory");
  return { success: true, message: "¡Orden actualizada con éxito!" };
}

export async function deleteOrder(orderId: number): Promise<FormState> {
  const supabase = await createClientServer();

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .single();

  if (fetchError) {
    return { success: false, message: "No se pudo encontrar la orden." };
  }

  if (order.status === "Completed") {
    return {
      success: false,
      message: "No se puede eliminar una orden completada.",
    };
  }

  const { error: deleteError } = await supabase
    .from("orders")
    .delete()
    .eq("id", orderId);

  if (deleteError) {
    console.error("Error al eliminar orden:", deleteError.message);
    return { success: false, message: deleteError.message };
  }

  revalidatePath("/orders");
  return { success: true, message: "Orden eliminada con éxito." };
}

export async function getOverallOrderStats(): Promise<OrderStatsData | null> {
  const supabase = await createClientServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .rpc("get_overall_order_stats", {
      p_user_id: user.id,
    })
    .single();

  if (error) {
    console.error(
      "Error al obtener estadísticas de órdenes (RPC):",
      error.message
    );
    return null;
  }

  return data as OrderStatsData;
}

export async function getPaginatedOrders(
  page: number,
  pageSize: number,
  filter: string | null,
  searchQuery?: string
) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const supabase = await createClientServer();

  let query = supabase
    .from("orders")
    .select(
      `
      id,
      po_code,
      status,
      total_cost,
      expected_delivery_date,
      supplier:suppliers ( supplier_name ),
      items:order_items (
        quantity,
        cost_per_item,
        product:products ( product_name, product_type, product_category )
      )
    `,
      { count: "exact" }
    )
    .range(from, to)
    .order("expected_delivery_date", { ascending: false });

  if (filter === "All") {
    // Sin filtro adicional de estado
  } else if (filter) {
    query = query.eq("status", filter);
  } else {
    query = query.in("status", ["Pending", "Shipped"]);
  }

  if (searchQuery) {
    query = query.ilike("po_code", `%${searchQuery}%`);
  }

  const { data, error, count } = await query;

  if (error) {
    console.error("Error al obtener órdenes:", error.message);
    throw error;
  }

  return { data, total: count ?? 0 };
}
