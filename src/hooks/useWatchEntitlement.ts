import { useCallback, useEffect, useState } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { isRevenueCatConfigured, WATCH_ENTITLEMENT_ID } from '../config/watchPurchase';
import {
  configurePurchasesSync,
  getWatchEntitlementStatus,
  watchEntitlementActive,
} from '../services/watchEntitlement';
import { useDevWatchUnlockStore } from '../store/devWatchUnlockStore';

export function useWatchEntitlement() {
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const demoUnlocked = useDevWatchUnlockStore((s) => s.demoUnlocked);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const ok = await getWatchEntitlementStatus();
      setUnlocked(ok);
    } catch {
      setUnlocked(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!isRevenueCatConfigured()) return;
    configurePurchasesSync();
    const fn = (info: CustomerInfo) => {
      setUnlocked(watchEntitlementActive(info));
    };
    Purchases.addCustomerInfoUpdateListener(fn);
    return () => {
      Purchases.removeCustomerInfoUpdateListener(fn);
    };
  }, []);

  const devModeUnlock =
    typeof __DEV__ !== 'undefined' && __DEV__ && demoUnlocked;

  return {
    /** Platný přístup na hodinky (IAP nebo dev demo). */
    canUseWatchFeatures: unlocked || devModeUnlock,
    /** Pouze RevenueCat entitlement (bez dev demo). */
    revenueCatUnlocked: unlocked,
    loading,
    refresh,
    hasStoreConfig: isRevenueCatConfigured(),
    entitlementId: WATCH_ENTITLEMENT_ID,
    isDevDemoUnlock: Boolean(devModeUnlock),
  };
}
