"use client";

import { useActionState, useEffect, useRef } from "react";
import { updatePasswordSettings } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";
import { FormState } from "@/lib/types";
import PasswordInput from "@/components/ui/PasswordInput";

const initialState: FormState = { success: false, message: "" };

export function SecuritySettings() {
  const [state, formAction, isPending] = useActionState(
    updatePasswordSettings,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state?.success]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-5 animate-in fade-in duration-300"
    >
      <div className="p-4 bg-yellow-50 text-yellow-800 text-sm rounded-md mb-2 border border-yellow-200">
        Protege tu cuenta usando una contraseña segura.
      </div>

      {!state?.success && state?.message && (
        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200">
          {state.message}
        </div>
      )}

      {state?.success && state?.message && (
        <div className="p-3 bg-green-50 text-green-600 text-sm rounded-md border border-green-200">
          {state.message}
        </div>
      )}

      <PasswordInput
        label="Contraseña actual"
        name="current_password"
        placeholder="Ingresa tu contraseña actual"
      />
      <PasswordInput
        label="Nueva contraseña"
        name="new_password"
        placeholder="Ingresa tu nueva contraseña"
      />
      <PasswordInput
        label="Confirmar contraseña"
        name="confirm_password"
        placeholder="Confirma tu nueva contraseña"
      />

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Actualizando..." : "Actualizar contraseña"}
        </Button>
      </div>
    </form>
  );
}
