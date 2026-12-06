import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

export const DemoWalletPortalTarget = createContext(null);

export function useDemoWalletPortal() {
  const target = useContext(DemoWalletPortalTarget);
  return (content) => target ? createPortal(content, target) : null;
}
