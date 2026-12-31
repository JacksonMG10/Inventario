import {
  DashboardIcon,
  InventoryIcon,
  ReportsIcon,
  SuppliersIcon,
  OrdersIcon,
  SettingsIcon,
} from "@/components/icons";
import React from "react";

type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

export const LOW_STOCK_THRESHOLD = 10;

export interface NavLink {
  href: string;
  label: string;
  icon: IconComponent;
}

export const MAIN_NAV_LINKS: NavLink[] = [
  {
    href: "/dashboard",
    label: "Inicio",
    icon: DashboardIcon,
  },
  {
    href: "/sales",
    label: "Ventas",
    icon: OrdersIcon,
  },
  {
    href: "/inventory",
    label: "Inventario",
    icon: InventoryIcon,
  },
  {
    href: "/orders",
    label: "Pedidos",
    icon: OrdersIcon,
  },
  {
    href: "/customers",
    label: "Clientes",
    icon: SuppliersIcon,
  },
  {
    href: "/suppliers",
    label: "Proveedores",
    icon: SuppliersIcon,
  },
  {
    href: "/reports",
    label: "Reportes",
    icon: ReportsIcon,
  },
];

export const FOOTER_NAV_LINKS: NavLink[] = [
  {
    href: "/settings",
    label: "Configuración",
    icon: SettingsIcon,
  },
];

export const PAYMENT_METHODS = [
  { label: "Efectivo", value: "Cash" },
  { label: "Transferencia / Bancolombia / PSE", value: "Transfer" },
  { label: "Nequi", value: "Nequi" },
  { label: "Daviplata", value: "Daviplata" },
  { label: "Tarjeta", value: "Card" },
] as const;

export const PAYMENT_STATUSES = [
  { label: "Pagado", value: "Paid" },
  { label: "Fiado / Pendiente", value: "Debt" },
] as const;

export const ORDER_STATUSES = [
  { label: "Pendiente", value: "Pending" },
  { label: "Enviado", value: "Shipped" },
  { label: "Completado", value: "Completed" },
] as const;

export const PRODUCT_CATEGORIES = [
  { label: "Electrónica", value: "electronics" },
  { label: "Ropa y calzado", value: "clothing" },
  { label: "Hogar y muebles", value: "home" },
  { label: "Belleza y salud", value: "beauty" },
  { label: "Deportes y aire libre", value: "sports" },
] as const;

export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number]["value"];
export type PaymentStatusValue = (typeof PAYMENT_STATUSES)[number]["value"];
export type OrderStatusValue = (typeof ORDER_STATUSES)[number]["value"];
export type ProductCategoryValue = (typeof PRODUCT_CATEGORIES)[number]["value"];
