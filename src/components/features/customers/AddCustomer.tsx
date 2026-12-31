"use client";

import {
  useState,
  useActionState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { insertCustomer } from "@/lib/actions/customers";
import { Button } from "@/components/ui/Button";
import LabeledInput from "@/components/ui/LabeledInput";
import Modal from "@/components/ui/Modal";
import { FormState } from "@/lib/types";

const initialState: FormState = {
  success: false,
  message: "",
};

export default function AddCustomer({
  onOrderChange,
}: {
  onOrderChange: () => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const processedStateRef = useRef(initialState);
  const [state, formAction, isPending] = useActionState(
    insertCustomer,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  const handleDiscard = useCallback(() => {
    formRef.current?.reset();
    setShowForm(false);
  }, []);
  useEffect(() => {
    if (state !== processedStateRef.current && state.message) {
      alert(state.message);
      processedStateRef.current = state;
      if (state.success) {
        handleDiscard();
        onOrderChange();
      }
    }
  }, [state, onOrderChange, handleDiscard]);

  return (
    <div className="">
      <Button
        onClick={() => setShowForm(true)}
        className="text-xs sm:text-base"
      >
        Agregar cliente
      </Button>
      <Modal
        isOpen={showForm}
        onClose={handleDiscard}
        title="Nuevo cliente"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={handleDiscard}
              className="text-xs sm:text-base"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              form="customer-form"
              disabled={isPending}
              className="text-xs sm:text-base"
            >
              {isPending ? "Guardando..." : "Agregar cliente"}
            </Button>
          </>
        }
      >
        <form
          id="customer-form"
          ref={formRef}
          action={formAction}
          className="flex flex-col gap-5"
        >
          <LabeledInput
            id="customer_name"
            name="customer_name"
            label="Nombre del cliente"
            type="text"
            placeholder="Ej: Juan Pérez"
            required
          />

          <LabeledInput
            id="address"
            name="address"
            label="Dirección"
            type="text"
            placeholder="Ej: Calle 10 # 20-30, Bogotá"
            required
          />

          <LabeledInput
            id="contact_number"
            name="contact_number"
            label="Teléfono / Celular"
            type="tel"
            placeholder="Ej: 3001234567"
            required
          />
        </form>
      </Modal>
    </div>
  );
}
