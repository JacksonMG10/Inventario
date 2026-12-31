"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions/auth";
import PasswordInput from "@/components/ui/PasswordInput";
import InputField from "@/components/ui/InputField";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

const initialState = { success: "", error: "" };

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4 w-full sm:w-100">
      <InputField
        id="email"
        name="email"
        type="email"
        label="Correo electrónico"
        placeholder="Ingresa tu correo electrónico"
        required
      />
      <PasswordInput name="password" placeholder="Ingresa tu contraseña" />
      <div className="flex flex-row justify-between gap-4">
        <label className="flex items-center gap-2 text-xs sm:text-base">
          <input
            type="checkbox"
            name="remember"
            defaultChecked
            className="accent-blue-600"
          />
          Recordarme por 30 días
        </label>
        <Link
          href="/forgot-password"
          className="text-red-700 text-sm sm:text-base"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>
      {state.error && (
        <div className="text-red-500">
          <p>{state.error}</p>
        </div>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Iniciando sesión..." : "Iniciar sesión"}
      </Button>
    </form>
  );
}
