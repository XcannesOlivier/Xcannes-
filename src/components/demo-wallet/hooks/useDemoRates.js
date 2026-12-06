import { useMemo } from "react";
import { DEMO_RATES_USD_PER_UNIT } from "../DemoWalletModel";

export function useDemoRates(wallets) {
  return useMemo(() => {
    const rates = { ...DEMO_RATES_USD_PER_UNIT };
    // Preserve allocations in currencies selected in an older demo session.
    for (const wallet of Object.values(wallets || {})) {
      for (const code of Object.keys(wallet?.allocations || {})) {
        if (/^[A-Z]{3}$/.test(code) && !Object.hasOwn(rates, code)) {
          rates[code] = 1;
        }
      }
    }
    return rates;
  }, [wallets]);
}
