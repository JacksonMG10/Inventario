"use server";

import { createClientServer } from "@/lib/supabase/server";
import { ChartData, DashboardCardStats } from "@/lib/types";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";

export async function getDashboardStats(period: string = "monthly") {
  const supabase = await createClientServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: salesStats, error: salesError } = await supabase
    .rpc("get_dashboard_card_stats", { p_user_id: user.id })
    .single<DashboardCardStats>();

  if (salesError) {
    console.error(
      "Error al obtener las estadísticas del panel:",
      salesError.message
    );
  }

  const totalRevenue = Number(salesStats?.total_revenue) || 0;
  const totalProfit = Number(salesStats?.total_profit) || 0;
  const totalCost = Number(salesStats?.total_cost) || 0;
  const totalQuantitySold = Number(salesStats?.total_qty_sold) || 0;

  const { data: productsData } = await supabase
    .from("products")
    .select(
      "id, product_name, amount_stock, product_category, product_image, sell_price"
    );

  const quantityInHand =
    productsData?.reduce((sum, p) => sum + (Number(p.amount_stock) || 0), 0) ||
    0;
  const uniqueCategories = new Set(productsData?.map((p) => p.product_category))
    .size;

  const { data: orders } = await supabase
    .from("orders")
    .select("id, total_cost, status, created_at");

  const totalPurchaseOrders =
    orders?.reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0) || 0;
  const shippedOrders =
    orders?.filter((p) => p.status === "Shipped").length || 0;
  const pendingOrders =
    orders?.filter((p) => p.status === "Pending").length || 0;
  const totalOrders = orders?.length || 0;

  const { data: incomingItems } = await supabase
    .from("order_items")
    .select(
      `
      quantity,
      order:orders!inner(status)
    `
    )
    .in("orders.status", ["Pending", "Shipped"]);

  const toBeReceived =
    incomingItems?.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0) ||
    0;

  const { count: supplierCount } = await supabase
    .from("suppliers")
    .select("*", { count: "exact", head: true });

  const { data: salesItems } = await supabase
    .from("sales_items")
    .select("product_id, quantity, sale:sales!inner(user_id)")
    .eq("sale.user_id", user.id);

  const productSalesMap = new Map<string, number>();
  salesItems?.forEach((item) => {
    const pid = String(item.product_id);
    const qty = Number(item.quantity) || 0;
    productSalesMap.set(pid, (productSalesMap.get(pid) || 0) + qty);
  });

  const bestSelling =
    productsData
      ?.map((p) => ({
        id: String(p.id),
        name: p.product_name,
        remainingStock: Number(p.amount_stock) || 0,
        price: Number(p.sell_price) || 0,
        soldQuantity: productSalesMap.get(String(p.id)) || 0,
      }))
      .filter((p) => p.soldQuantity > 0)
      .sort((a, b) => b.soldQuantity - a.soldQuantity)
      .slice(0, 5) || [];

  const lowStock =
    productsData
      ?.filter((p) => (Number(p.amount_stock) || 0) < LOW_STOCK_THRESHOLD)
      .sort((a, b) => (Number(a.amount_stock) || 0) - (Number(b.amount_stock) || 0))
      .map((p) => ({
        id: String(p.id),
        name: p.product_name,
        remainingStock: Number(p.amount_stock) || 0,
        image: p.product_image,
      })) || [];

  const { data: chartData, error: chartError } = await supabase.rpc(
    "get_dashboard_chart_data",
    {
      p_user_id: user.id,
      p_period: period,
    }
  );

  if (chartError) {
    console.error(
      "Error al obtener los datos de gráficos:",
      chartError.message
    );
  }

  return {
    sales: {
      revenue: totalRevenue,
      profit: totalProfit,
      cost: totalCost,
      quantitySold: totalQuantitySold,
    },
    inventory: {
      quantityInHand,
      toBeReceived,
    },
    purchase: {
      cost: totalPurchaseOrders,
      purchase: totalOrders,
      shipped: shippedOrders,
      pending: pendingOrders,
    },
    products: {
      suppliers: supplierCount || 0,
      categories: uniqueCategories,
    },
    bestSelling,
    lowStock,
    charts: (chartData as ChartData[]) || [],
  };
}
