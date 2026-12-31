"use server";

import { createClientServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { FormState, User } from "@/lib/types";

export async function getProfile(): Promise<User | null> {
  const supabase = await createClientServer();

  try {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) return null;

    const { data: profile, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", authUser.id)
      .single();

    if (error) {
      console.error("Error al obtener el perfil en la BD:", error);
      return {
        id: authUser.id,
        email: authUser.email!,
        name: "Usuario",
        profile_picture: null,
      };
    }

    return {
      id: authUser.id,
      email: authUser.email!,
      name: profile.name || "Usuario",
      profile_picture: profile.profile_picture,
      created_at: profile.created_at,
      updated_at: profile.updated_at,
    };
  } catch (error) {
    console.error("Error inesperado en getProfile:", error);
    return null;
  }
}

export async function updateProfile(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "No autorizado." };
  }

  const fullName = (formData.get("full_name") as string)?.trim();
  const imageFile = formData.get("profile_picture") as File | null;

  if (!fullName) {
    return { success: false, message: "El nombre completo es obligatorio." };
  }

  let publicUrl: string | null = null;

  if (imageFile && imageFile.size > 0 && imageFile.name !== "undefined") {
    if (!imageFile.type.startsWith("image/")) {
      return { success: false, message: "El archivo debe ser una imagen." };
    }

    if (imageFile.size > 2 * 1024 * 1024) {
      return {
        success: false,
        message: "El archivo debe pesar menos de 2 MB.",
      };
    }

    const fileName = `${Date.now()}-${imageFile.name}`;
    const filePath = `avatars/${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("images")
      .upload(filePath, imageFile, {
        upsert: true,
      });

    if (uploadError) {
      console.error("Error al subir la imagen de perfil:", uploadError);
      return { success: false, message: "No se pudo subir la imagen." };
    }

    const { data: urlData } = supabase.storage
      .from("images")
      .getPublicUrl(filePath);

    publicUrl = urlData.publicUrl;
  }

  const updateData: Partial<User> = {
    name: fullName,
    updated_at: new Date().toISOString(),
  };

  if (publicUrl) {
    updateData.profile_picture = publicUrl;
  }

  const { error: dbError } = await supabase
    .from("users")
    .update(updateData)
    .eq("id", user.id);

  if (dbError) {
    console.error("Error al actualizar el perfil en la BD:", dbError);
    return { success: false, message: "No se pudo actualizar el perfil." };
  }

  revalidatePath("/settings");
  return { success: true, message: "¡Perfil actualizado con éxito!" };
}
