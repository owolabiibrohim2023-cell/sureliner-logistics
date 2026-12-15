import { useCallback, useEffect, useState } from 'react';
import type { Shipment } from '@/types';
import { getAllShipments, getShipmentsByCustomer } from '@/services/shipmentService';

export function useShipments(customerId?: string) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(() => {
    setIsLoading(true);
    try {
      const data = customerId ? getShipmentsByCustomer(customerId) : getAllShipments();
      setShipments(data);
    } finally {
      setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { shipments, isLoading, refresh };
}
