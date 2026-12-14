import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { systemService } from '../services/systemService';

const DEFAULT_CONFIG = {
  purchasingEnabled: false,
  legalEligibilityVerified: false,
  adminEnabled: false,
  codAllowed: false,
  serviceablePincodes: [],
  deliveryFee: 99,
  freeDeliveryThreshold: 1500,
  maxOrderValue: 25000,
  paymentProvider: 'sandbox',
  orderingMessage:
    'Online ordering availability is being verified. You can browse the catalogue and build your cart.',
};

const SystemContext = createContext({
  config: DEFAULT_CONFIG,
  loading: true,
  refresh: async () => {},
});

export function SystemProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await systemService.getConfig();
      setConfig((current) => ({ ...current, ...data.config }));
    } catch (error) {
      // Keep safe defaults (ordering disabled) if the API is unreachable.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ config, loading, refresh }),
    [config, loading, refresh]
  );

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}

export function useSystem() {
  return useContext(SystemContext);
}

export { DEFAULT_CONFIG };
