"use server";

import { createClientServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { sanitizePhoneNumber } from "@/lib/utils/formatters";
import { FormState } from "@/lib/types";

export async function getAllCustomers() {
  const supabase = await createClientServer();

  const { data, error } = await supabase
    .from("customers")
    .select("id, name, address, contact_number")
    .order("name");

  if (error) {
    console.error("Error al obtener todos los clientes:", error.message);
    return [];
  }

  return data;
}

export async function insertCustomer(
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

  const customer_name = (formData.get("customer_name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim();
  const contact_number_str = (formData.get("contact_number") as string)?.trim();
  const sanitized_contact = sanitizePhoneNumber(contact_number_str);

  if (!customer_name || !address || !sanitized_contact) {
    return {
      success: false,
      message:
        "El nombre del cliente, la dirección y el teléfono de contacto son obligatorios.",
    };
  }

  const contact_number = Number.parseInt(sanitized_contact, 10);
  if (!Number.isSafeInteger(contact_number) || contact_number <= 0) {
    return {
      success: false,
      message: "Formato de número de contacto inválido.",
    };
  }

  const { error } = await supabase.from("customers").insert({
    name: customer_name,
    address,
    contact_number,
    user_id: user.id,
  });

  if (error) {
    console.error("Error al crear cliente:", error.message);
    return {
      success: false,
      message: `No se pudo crear el cliente: ${error.message}`,
    };
  }

  revalidatePath("/customers");
  return { success: true, message: "¡Cliente agregado con éxito!" };
}

export async function updateCustomer(
  previousState: FormState | null,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();
  const id = formData.get("id") as string;
  const customer_name = (formData.get("customer_name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim();
  const contact_raw = (formData.get("contact_number") as string)?.trim();

  const contact_sanitized = sanitizePhoneNumber(contact_raw);
  const contact_number = Number.parseInt(contact_sanitized, 10);

  if (
    !id ||
    !customer_name ||
    !Number.isSafeInteger(contact_number) ||
    contact_number <= 0
  ) {
    return { success: false, message: "Datos inválidos." };
  }

  const { error } = await supabase
    .from("customers")
    .update({
      name: customer_name,
      address,
      contact_number,
    })
    .eq("id", id);

  if (error) {
    console.error("Error al actualizar cliente:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/customers");
  return { success: true, message: "Cliente actualizado con éxito." };
}

export async function deleteCustomer(id: string): Promise<FormState> {
  const supabase = await createClientServer();

  const { error } = await supabase.from("customers").delete().eq("id", id);

  if (error) {
    console.error("Error al eliminar cliente:", error.message);
    return { success: false, message: error.message };
  }

  revalidatePath("/customers");
  return { success: true, message: "Cliente eliminado con éxito." };
}

export async function getPaginatedCustomersByUser(
  page: number,
  pageSize: number,
  searchQuery?: string
) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const supabase = await createClientServer();

  let query = supabase
    .from("customers")
    .select("*", { count: "exact" })
    .range(from, to)
    .order("name", { ascending: true });

  if (searchQuery) {
    query = query.ilike("name", `%${searchQuery}%`);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return { data, total: count ?? 0 };
}
