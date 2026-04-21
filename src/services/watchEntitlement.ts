import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import {
  getRevenueCatApiKey,
  isRevenueCatConfigured,
  WATCH_ENTITLEMENT_ID,
} from '../config/watchPurchase';

let configured = false;

export function configurePurchasesSync(): boolean {
  const key = getRevenueCatApiKey();
  if (!key || configured) return configured;
  try {
    Purchases.configure({ apiKey: key });
    configured = true;
    return true;
  } catch {
    return false;
  }
}

export function isPurchasesReady(): boolean {
  return configured;
}

export function watchEntitlementActive(info: CustomerInfo): boolean {
  return info.entitlements.active[WATCH_ENTITLEMENT_ID] != null;
}

export async function getWatchEntitlementStatus(): Promise<boolean> {
  if (!configurePurchasesSync()) return false;
  try {
    const info = await Purchases.getCustomerInfo();
    return watchEntitlementActive(info);
  } catch {
    return false;
  }
}

export async function syncPurchasesUser(appUserId: string | null): Promise<void> {
  if (!isRevenueCatConfigured() || !configurePurchasesSync()) return;
  try {
    if (appUserId) {
      await Purchases.logIn(appUserId);
    } else {
      await Purchases.logOut();
    }
  } catch {
    /* anonymní režim / sandbox */
  }
}

/** První dostupný balíček z aktuální offering (nastav v RevenueCat). */
export async function getDefaultWatchPackage(): Promise<PurchasesPackage | null> {
  if (!configurePurchasesSync()) return null;
  try {
    const offerings = await Purchases.getOfferings();
    const pkgs = offerings.current?.availablePackages ?? [];
    return pkgs[0] ?? null;
  } catch {
    return null;
  }
}

export async function purchaseWatchPackage(pkg: PurchasesPackage): Promise<CustomerInfo> {
  if (!configurePurchasesSync()) {
    throw new Error('Nákupy nejsou na tomto zařízení dostupné.');
  }
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return customerInfo;
}

export async function restoreWatchPurchases(): Promise<CustomerInfo> {
  if (!configurePurchasesSync()) {
    throw new Error('Obnova nákupů není dostupná.');
  }
  const info = await Purchases.restorePurchases();
  return info;
}

