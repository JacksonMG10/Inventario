"use server";

import { createClientServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { sanitizePhoneNumber } from "@/lib/utils/formatters";
import { FormState } from "@/lib/types";

export async function getAllSuppliers() {
  const supabase = await createClientServer();

  const { data, error } = await supabase
    .from("suppliers")
    .select("id, supplier_name, contact_number")
    .order("supplier_name");

  if (error) {
    console.error("Error al obtener todos los proveedores:", error.message);
    return [];
  }

  return data;
}

export async function insertSupplier(
  previousState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { success: false, message: "Usuario no autenticado." };
  }

  const supplier_name = (formData.get("supplier_name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim();
  const contact_number_str = (formData.get("contact_number") as string)?.trim();
  const purchase_link = (formData.get("purchase_link") as string)?.trim();

  const sanitized_contact = sanitizePhoneNumber(contact_number_str);

  if (!supplier_name || !sanitized_contact) {
    return {
      success: false,
      message: "El nombre del proveedor y el teléfono son obligatorios.",
    };
  }

  const contact_number = Number.parseInt(sanitized_contact, 10);
  if (!Number.isSafeInteger(contact_number) || contact_number <= 0) {
    return {
      success: false,
      message: "Formato de número de contacto inválido.",
    };
  }

  const { error } = await supabase.from("suppliers").insert({
    supplier_name,
    address,
    contact_number,
    purchase_link,
    user_id: user.id,
  });

  if (error) {
    console.error("Error al crear proveedor:", error.message);
    return {
      success: false,
      message: `No se pudo crear el proveedor: ${error.message}`,
    };
  }

  revalidatePath("/suppliers");
  return { success: true, message: "¡Proveedor agregado con éxito!" };
}

export async function updateSupplier(
  previousState: FormState | null,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();
  const id = (formData.get("id") as string)?.trim();
  const supplier_name = (formData.get("supplier_name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim();
  const contact_raw = (formData.get("contact_number") as string)?.trim();
  const purchase_link = (formData.get("purchase_link") as string)?.trim();

  const contact_sanitized = sanitizePhoneNumber(contact_raw);
  const contact_number = Number.parseInt(contact_sanitized, 10);

  if (
    !id ||
    !supplier_name ||
    !Number.isSafeInteger(contact_number) ||
    contact_number <= 0
  ) {
    return { success: false, message: "Datos inválidos." };
  }

  const { error } = await supabase
    .from("suppliers")
    .update({
      supplier_name,
      address,
      contact_number,
      purchase_link,
    })
    .eq("id", id);

  if (error) {
    console.error("Error al actualizar proveedor:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/suppliers");
  return { success: true, message: "Proveedor actualizado con éxito." };
}

export async function deleteSupplier(id: string): Promise<FormState> {
  const supabase = await createClientServer();

  const { error } = await supabase.from("suppliers").delete().eq("id", id);

  if (error) {
    console.error("Error al eliminar proveedor:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/suppliers");
  return { success: true, message: "Proveedor eliminado con éxito." };
}

export async function getPaginatedSuppliersByUser(
  page: number,
  pageSize: number,
  searchQuery?: string
) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const supabase = await createClientServer();

  let query = supabase
    .from("suppliers")
    .select("*", { count: "exact" })
    .range(from, to)
    .order("id");

  if (searchQuery) {
    query = query.ilike("supplier_name", `%${searchQuery}%`);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return { data, total: count ?? 0 };
}
