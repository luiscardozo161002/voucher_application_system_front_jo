import { useQuery } from '@tanstack/react-query';
import { supplierApi } from '@/entities/supplier.api';

export function useAllSuppliers() {
  return useQuery({
    queryKey: ['suppliers-all'],
    queryFn: () => supplierApi.search({ active: true, size: 500 }),
    staleTime: 1000 * 60 * 5,
  });
}
