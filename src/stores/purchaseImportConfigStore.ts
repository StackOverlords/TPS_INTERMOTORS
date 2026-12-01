import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Porcentajes que se aplican a cada línea al importar un pedido en
 * "Registrar Compra". Se configuran en Configuración > Avanzado.
 */
const PURCHASE_IMPORT_DEFAULTS = {
  INC_P_VENTA: 120,
  INC_P_VENTA_ALT: 16,
} as const;

const MIN_PERCENT = 0;
const MAX_PERCENT = 1000;

const clampPercent = (value: number): number =>
  Number.isFinite(value) ? Math.max(MIN_PERCENT, Math.min(MAX_PERCENT, value)) : MIN_PERCENT;

interface PurchaseImportConfigState {
  /** % de incremento sobre el costo para el precio de venta */
  incPVenta: number;
  /** % de incremento sobre el precio de venta para el precio con factura */
  incPVentaAlt: number;
  setIncPVenta: (value: number) => void;
  setIncPVentaAlt: (value: number) => void;
  reset: () => void;
}

export const usePurchaseImportConfigStore = create<PurchaseImportConfigState>()(
  persist(
    (set) => ({
      incPVenta: PURCHASE_IMPORT_DEFAULTS.INC_P_VENTA,
      incPVentaAlt: PURCHASE_IMPORT_DEFAULTS.INC_P_VENTA_ALT,
      setIncPVenta: (value) => set({ incPVenta: clampPercent(value) }),
      setIncPVentaAlt: (value) => set({ incPVentaAlt: clampPercent(value) }),
      reset: () =>
        set({
          incPVenta: PURCHASE_IMPORT_DEFAULTS.INC_P_VENTA,
          incPVentaAlt: PURCHASE_IMPORT_DEFAULTS.INC_P_VENTA_ALT,
        }),
    }),
    {
      name: 'purchase-import-config-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export { MAX_PERCENT, MIN_PERCENT, PURCHASE_IMPORT_DEFAULTS };
