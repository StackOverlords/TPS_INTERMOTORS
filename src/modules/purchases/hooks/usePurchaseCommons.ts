import { useQuery } from '@tanstack/react-query';
import { purchaseCommonsService } from '../services/purchaseCommonsService';
import { PURCHASE_COMMONS_KEYS } from '../constants/purchasesCommonsQuerykeys';
import type { PurchaseModality, PurchaseType, SelectOption } from '../types/purchaseCommons';

const STALE_TIME = 1000 * 60 * 15; // 15 minutos: son catálogos que casi no cambian

const toOptions = (data: PurchaseType | PurchaseModality | undefined): SelectOption[] =>
  data && typeof data === 'object'
    ? Object.entries(data).map(([key, value]) => ({ value: key, label: value }))
    : [];

const toErrorMessage = (error: unknown): string | null => {
  if (!error) return null;
  return error instanceof Error ? error.message : String(error);
};

/**
 * Catálogos del formulario de compra: tipos, formas y responsables.
 *
 * Antes se cargaban una sola vez al montar, sin reintento: si esa petición
 * fallaba (p. ej. token vencido) las tres listas quedaban vacías hasta
 * cerrar la pestaña. Con React Query reintentan, se cachean entre pestañas
 * y se vuelven a pedir al recuperar el foco o la conexión.
 */
export const usePurchaseCommons = () => {
  const typesQuery = useQuery({
    queryKey: PURCHASE_COMMONS_KEYS.types(),
    queryFn: purchaseCommonsService.getPurchaseTypes,
    staleTime: STALE_TIME,
    select: toOptions,
  });

  const modalitiesQuery = useQuery({
    queryKey: PURCHASE_COMMONS_KEYS.modalities(),
    queryFn: purchaseCommonsService.getPurchaseModalities,
    staleTime: STALE_TIME,
    select: toOptions,
  });

  const responsiblesQuery = useQuery({
    queryKey: PURCHASE_COMMONS_KEYS.responsibles(),
    queryFn: purchaseCommonsService.getResponsibles,
    staleTime: STALE_TIME,
    select: (data): SelectOption[] =>
      Array.isArray(data) ? data.map((r) => ({ value: r.id, label: r.nombre })) : [],
  });

  return {
    purchaseTypes: typesQuery.data ?? [],
    purchaseModalities: modalitiesQuery.data ?? [],
    responsibles: responsiblesQuery.data ?? [],
    loading: {
      types: typesQuery.isLoading,
      modalities: modalitiesQuery.isLoading,
      responsibles: responsiblesQuery.isLoading,
    },
    errors: {
      types: toErrorMessage(typesQuery.error),
      modalities: toErrorMessage(modalitiesQuery.error),
      responsibles: toErrorMessage(responsiblesQuery.error),
    },
    refetch: {
      purchaseTypes: typesQuery.refetch,
      purchaseModalities: modalitiesQuery.refetch,
      responsibles: responsiblesQuery.refetch,
      all: () =>
        Promise.all([typesQuery.refetch(), modalitiesQuery.refetch(), responsiblesQuery.refetch()]),
    },
  };
};
