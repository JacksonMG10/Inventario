"use client";

import {
  useState,
  useActionState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { insertProduct } from "@/lib/actions/products";
import { Button } from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import LabeledInput from "@/components/ui/LabeledInput";
import LabeledSelect from "@/components/ui/LabeledSelect";
import ImageDropzone from "@/components/ui/ImageDropzone";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { formatDisplayPhoneNumber } from "@/lib/utils/formatters";
import { FormState, SupplierOption } from "@/lib/types";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

const initialState: FormState = {
  success: false,
  message: "",
};

interface AddProductProps {
  suppliers: SupplierOption[];
  onOrderChange: () => void;
}

export default function AddProduct({
  suppliers,
  onOrderChange,
}: AddProductProps) {
  const [showForm, setShowForm] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    insertProduct,
    initialState
  );
  const [selectedSupplierID, setSelectedSupplierId] = useState<string | null>(
    null
  );
  const formRef = useRef<HTMLFormElement>(null);
  const processedStateRef = useRef(initialState);

  const supplierOptions = suppliers.map((supplier) => ({
    id: supplier.id,
    main_text: supplier.supplier_name,
    secondary_text: String(formatDisplayPhoneNumber(supplier.contact_number)),
  }));

  const handleDiscard = useCallback(() => {
    formRef.current?.reset();
    setPreviewUrl(null);
    setShowForm(false);
  }, []);

  const handleFileChange = (file: File | null) => {
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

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
    <>
      <Button
        onClick={() => setShowForm(true)}
        className="flex items-center text-xs sm:text-base"
      >
        Agregar producto
      </Button>
      <Modal
        isOpen={showForm}
        onClose={handleDiscard}
        title="Nuevo producto"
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
              form="product-form"
              disabled={isPending}
              className="text-xs sm:text-base"
            >
              {isPending ? "Guardando..." : "Agregar producto"}
            </Button>
          </>
        }
      >
        <form
          id="product-form"
          ref={formRef}
          action={formAction}
          className="flex flex-col gap-5"
        >
          <ImageDropzone
            name="image_file"
            previewUrl={previewUrl}
            onChange={handleFileChange}
          />
          <SearchableSelect
            label="Proveedor"
            name="supplier_id"
            options={supplierOptions}
            onSelect={setSelectedSupplierId}
            value={selectedSupplierID}
            required
          />
          <LabeledInput
            label="Nombre del producto"
            id="name"
            name="product_name"
            type="text"
            placeholder="Ej: Camisa manga larga"
            required
          />
          <LabeledInput
            label="Tipo de producto"
            id="type"
            name="product_type"
            type="text"
            placeholder="Ej: Ropa para hombre"
            required
          />
          <LabeledSelect
            label="Categoría del producto"
            id="category"
            name="product_category"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Selecciona una categoría
            </option>
            {PRODUCT_CATEGORIES.map((categories) => (
              <option key={categories.value} value={categories.value}>
                {categories.label}
              </option>
            ))}
          </LabeledSelect>
          <LabeledInput
            label="Cantidad (Stock)"
            id="amountStock"
            name="amount_stock"
            type="number"
            placeholder="Ej: 50"
            min={0}
            required
          />
          <LabeledInput
            label="Precio de compra (Costo)"
            id="priceBuy"
            name="buy_price"
            type="number"
            placeholder="Ej: 75000"
            min={0}
            required
          />
          <LabeledInput
            label="Precio de venta"
            id="priceSell"
            name="sell_price"
            type="number"
            placeholder="Ej: 149000"
            min={0}
            required
          />
        </form>
      </Modal>
    </>
  );
}
