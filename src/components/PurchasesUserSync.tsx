import { useEffect } from 'react';

import { syncPurchasesUser } from '../services/watchEntitlement';
import { useAuthStore } from '../store/authStore';

/**
 * Propojí RevenueCat s přihlášeným uživatelem (stejný e‑mail = obnova na jiném zařízení).
 */
export function PurchasesUserSync() {
  const userEmail = useAuthStore((s) => s.userEmail);
  const isGuest = useAuthStore((s) => s.isGuest);

  useEffect(() => {
    const id = userEmail && !isGuest ? userEmail : null;
    void syncPurchasesUser(id);
  }, [userEmail, isGuest]);

  return null;
}
