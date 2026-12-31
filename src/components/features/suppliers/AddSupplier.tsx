"use client";

import {
  useState,
  useActionState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { insertSupplier } from "@/lib/actions/suppliers";
import { Button } from "@/components/ui/Button";
import LabeledInput from "@/components/ui/LabeledInput";
import Modal from "@/components/ui/Modal";
import { FormState } from "@/lib/types";

const initialState: FormState = {
  success: false,
  message: "",
};

const AddSupplier = ({ onOrderChange }: { onOrderChange: () => void }) => {
  const [showForm, setShowForm] = useState(false);
  const processedStateRef = useRef(initialState);

  const [state, formAction, isPending] = useActionState(
    insertSupplier,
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
        Agregar proveedor
      </Button>
      <Modal
        isOpen={showForm}
        onClose={handleDiscard}
        title="Nuevo proveedor"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={handleDiscard}
              className="text-xs sm:text-base"
            >
              Descartar
            </Button>
            <Button
              type="submit"
              form="supplier-form"
              disabled={isPending}
              className="text-xs sm:text-base"
            >
              {isPending ? "Agregando..." : "Agregar proveedor"}
            </Button>
          </>
        }
      >
        <form
          id="supplier-form"
          ref={formRef}
          action={formAction}
          className="flex flex-col gap-5"
        >
          <LabeledInput
            id="supplier_name"
            name="supplier_name"
            label="Nombre del proveedor"
            type="text"
            placeholder="Ej.: Distribuidora Andina S.A.S."
            required
          />

          <LabeledInput
            id="address"
            name="address"
            label="Dirección del proveedor"
            type="text"
            placeholder="Ej.: Calle 72 # 10-34, Bogotá"
            required
          />

          <LabeledInput
            id="contact_number"
            name="contact_number"
            label="Teléfono de contacto"
            type="tel"
            placeholder="Ej.: +57 300 123 4567"
            required
          />

          <LabeledInput
            id="purchase_link"
            name="purchase_link"
            label="Enlace de compra"
            type="text"
            placeholder="Ej.: https://tienda.ejemplo.com/..."
          />
        </form>
      </Modal>
    </div>
  );
};

export default AddSupplier;
