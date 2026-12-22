import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/runtimeConfig";
import { readWalletLabelCache, writeWalletLabelCache } from "./walletLabelCache";

const trimmed = (value) => String(value || "").trim();

export function resolveWalletDisplayLabels(walletAddresses, wallet, walletLabel, cachedLabels, accountLabel) {
  const entries = new Map();
  for (const entry of walletAddresses || []) {
    const address = typeof entry === "string" ? entry : entry?.address;
    if (!address) continue;
    const label = typeof entry === "string" ? "" : trimmed(entry.label);
    if (!entries.has(address) || (!entries.get(address) && label)) {
      entries.set(address, label);
    }
  }
  if (wallet && !entries.has(wallet)) entries.set(wallet, "");

  let unnamedCount = 0;
  const accounts = Array.from(entries, ([addr, label]) => {
    const name = (addr === wallet ? trimmed(walletLabel) : "") ||
      label || trimmed(cachedLabels[addr]);
    return { addr, label: name || `${accountLabel} ${++unnamedCount}` };
  });

  return {
    activeWalletLabel: accounts.find(({ addr }) => addr === wallet)?.label || accountLabel,
    otherWalletEntries: accounts.filter(({ addr }) => addr !== wallet),
  };
}

export function useWalletDisplayLabels(walletAddresses, wallet, walletLabel, accountLabel) {
  const [labelsByAddress, setLabelsByAddress] = useState({});

  const walletAddressSet = useMemo(() => {
    const set = new Set();
    for (const w of walletAddresses || []) {
      const addr = typeof w === "string" ? w : w?.address;
      if (addr) set.add(addr);
    }
    if (wallet) set.add(wallet);
    return set;
  }, [wallet, walletAddresses]);

  const hasMultipleWallets = walletAddressSet.size > 1;

  // Hydrate cached labels once (client-side).
  useEffect(() => {
    try {
      const cached = readWalletLabelCache();
      if (cached && Object.keys(cached).length > 0) {
        setLabelsByAddress((prev) => ({ ...cached, ...prev }));
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Seed/clean label map from walletAddresses and active walletLabel,
  // so the UI updates immediately on wallet switch.
  useEffect(() => {
    if (!hasMultipleWallets) return;
    setLabelsByAddress((prev) => {
      const next = { ...prev };
      for (const w of walletAddresses || []) {
        const addr = typeof w === "string" ? w : w?.address;
        const label = typeof w === "string" ? "" : trimmed(w?.label);
        if (addr && label) next[addr] = label;
      }
      const active = trimmed(walletLabel);
      if (wallet && active) next[wallet] = active;
      for (const addr of Object.keys(next)) {
        if (!walletAddressSet.has(addr)) delete next[addr];
      }
      writeWalletLabelCache(next);
      return next;
    });
  }, [hasMultipleWallets, walletAddresses, walletAddressSet, wallet, walletLabel]);

  // Best-effort: resolve missing wallet labels in the background (prefetch).
  // In native relay mode, the multi-wallet list may not have labels.
  useEffect(() => {
    if (!hasMultipleWallets) return;

    let cancelled = false;
    const controller = new AbortController();

    const addrsToFetch = (walletAddresses || [])
      .map((w) => (typeof w === "string" ? w : w?.address))
      .filter(Boolean)
      .filter((addr) => {
        const entry = walletAddresses.find((w) =>
          typeof w === "string" ? w === addr : w?.address === addr,
        );
        const fromList = typeof entry === "string" ? "" : trimmed(entry?.label);
        if (fromList) return false;
        if (trimmed(labelsByAddress?.[addr])) return false;
        return true;
      });

    (async () => {
      // Fetch in parallel (small list) to reduce "late labels" feeling.
      await Promise.all(
        addrsToFetch.map(async (addr) => {
          if (cancelled) return;
          try {
            const res = await fetch(
              apiUrl(
                `/wallet/label?address=${encodeURIComponent(addr)}&allowFullReplay=false`,
              ),
              { signal: controller.signal },
            );
            const data = await res.json().catch(() => ({}));
            if (!res.ok) return;
            const label = trimmed(data?.label);
            if (!label) return;
            if (cancelled) return;
            setLabelsByAddress((prev) => {
              const next = { ...prev, [addr]: label };
              writeWalletLabelCache(next);
              return next;
            });
          } catch {
            // ignore (offline/cancelled)
          }
        }),
      );
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMultipleWallets, walletAddresses, walletAddressSet, labelsByAddress]);

  return useMemo(
    () => resolveWalletDisplayLabels(walletAddresses, wallet, walletLabel, labelsByAddress, accountLabel),
    [walletAddresses, wallet, walletLabel, labelsByAddress, accountLabel],
  );
}
