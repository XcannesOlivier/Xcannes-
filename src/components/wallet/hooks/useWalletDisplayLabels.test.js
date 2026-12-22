import { describe, expect, it } from "vitest";
import { resolveWalletDisplayLabels } from "./useWalletDisplayLabels";

describe("wallet display labels", () => {
  it("keeps the same account number when switching to an unnamed account", () => {
    const accounts = ["first", { address: "named", label: "Camille" }, "third"];
    const before = resolveWalletDisplayLabels(accounts, "named", "Camille", {}, "Compte");
    const after = resolveWalletDisplayLabels(accounts, "first", "", {}, "Compte");
    expect(after.activeWalletLabel).toBe(before.otherWalletEntries[0].label);
    expect(after.activeWalletLabel).toBe("Compte 1");
    expect(after.otherWalletEntries).toEqual([
      { addr: "named", label: "Camille" },
      { addr: "third", label: "Compte 2" },
    ]);
  });

  it("prefers real names and counts unique addresses in list order", () => {
    const accounts = ["first", { address: "first", label: "From list" }, "second", "third"];
    const result = resolveWalletDisplayLabels(accounts, "first", "Current name", { second: "Cached" }, "Account");
    expect(result.activeWalletLabel).toBe("Current name");
    expect(result.otherWalletEntries).toEqual([
      { addr: "second", label: "Cached" },
      { addr: "third", label: "Account 1" },
    ]);
  });

  it("closes the numbering gap when an account is given a name", () => {
    const accounts = ["first", "second", "third"];
    const before = resolveWalletDisplayLabels(accounts, "second", "", {}, "Compte");
    const after = resolveWalletDisplayLabels(accounts, "second", "Olivier", {}, "Compte");
    expect(before.activeWalletLabel).toBe("Compte 2");
    expect(before.otherWalletEntries[1].label).toBe("Compte 3");
    expect(after.activeWalletLabel).toBe("Olivier");
    expect(after.otherWalletEntries[1].label).toBe("Compte 2");
  });

  it("numbers the active account while the account list is being loaded", () => {
    expect(resolveWalletDisplayLabels(undefined, "first", "", {}, "Cuenta").activeWalletLabel).toBe("Cuenta 1");
  });
});
