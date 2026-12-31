"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClientServer } from "@/lib/supabase/server";
import { FormState } from "@/lib/types";

export async function login(
  prevState: { success: string; error: string },
  formData: FormData
) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const remember = !!formData.get("remember");

  const supabase = await createClientServer(remember);

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: "", error: "Correo electrónico o contraseña inválidos." };
  }

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}

export async function signup(
  prevState: { success: string; error: string },
  formData: FormData
) {
  const supabase = await createClientServer();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const display_name = formData.get("display_name") as string;

  if (!email || !password || !display_name) {
    return { success: "", error: "Todos los campos son obligatorios." };
  }

  const { data: existingUser } = await supabase
    .from("users")
    .select("email")
    .eq("email", email)
    .maybeSingle();

  if (existingUser) {
    return {
      success: "",
      error: "El correo electrónico ya está registrado. Usa otro correo.",
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return { success: "", error: error.message };
  }

  const { error: dbError } = await supabase.from("users").insert([
    {
      id: data.user?.id,
      name: display_name,
      email: data.user?.email,
    },
  ]);

  if (dbError) {
    return {
      success: "",
      error: "Error al guardar el usuario en la base de datos.",
    };
  }

  return {
    success:
      "¡Cuenta creada con éxito! Revisa tu correo electrónico para verificarla.",
    error: "",
  };
}

export async function logout() {
  const supabase = await createClientServer();

  await supabase.auth.signOut();

  revalidatePath("/dashboard", "layout");
  redirect("/login");
}

export async function resetPasswordEmail(
  prevState: { error: string; success: string },
  formData: FormData
) {
  const supabase = await createClientServer();
  const email = formData.get("email");

  if (typeof email !== "string" || !email) {
    return {
      success: "",
      error: "El correo electrónico es obligatorio.",
    };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email);

  if (error) {
    console.error("Error al restablecer contraseña en Supabase:", error);
    return {
      success: "",
      error: error.message,
    };
  }

  return {
    success:
      "Se envió el enlace para restablecer la contraseña. Revisa tu bandeja de entrada.",
    error: "",
  };
}

export async function updatePasswordEmail(
  prevState: { success: string; error: string },
  formData: FormData
) {
  const supabase = await createClientServer();

  const rawParams = formData.get("searchParams");
  const paramsString =
    typeof rawParams === "string" ? rawParams : String(rawParams ?? "");
  const params = new URLSearchParams(paramsString);

  const token_hash = params.get("token_hash");
  const type = params.get("type");

  if (!token_hash || type !== "recovery") {
    return {
      success: "",
      error: "Token inválido o faltante.",
    };
  }

  const { error: verifyError } = await supabase.auth.verifyOtp({
    token_hash,
    type: "recovery",
  });

  if (verifyError) {
    return {
      success: "",
      error: "El enlace de recuperación es inválido o ha expirado.",
    };
  }

  const password = formData.get("password") as string;
  if (!password) {
    return {
      success: "",
      error: "La contraseña es obligatoria.",
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({ password });

  if (updateError) {
    return {
      success: "",
      error: updateError.message,
    };
  }

  return {
    success:
      "¡Contraseña actualizada con éxito! Inicia sesión nuevamente.",
    error: "",
  };
}

export async function updatePasswordSettings(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClientServer();

  const currentPassword = formData.get("current_password") as string;
  const newPassword = formData.get("new_password") as string;
  const confirmPassword = formData.get("confirm_password") as string;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { success: false, message: "Todos los campos son obligatorios." };
  }

  if (newPassword !== confirmPassword) {
    return {
      success: false,
      message: "Las contraseñas nuevas no coinciden.",
    };
  }

  if (newPassword.length < 6) {
    return {
      success: false,
      message: "La contraseña debe tener al menos 6 caracteres.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { success: false, message: "Usuario no autenticado." };
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (signInError) {
    return { success: false, message: "La contraseña actual es incorrecta." };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    return { success: false, message: updateError.message };
  }

  revalidatePath("/settings");
  return { success: true, message: "¡Contraseña actualizada con éxito!" };
}
