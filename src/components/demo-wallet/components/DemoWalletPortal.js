import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

export const DemoWalletPageContext = createContext(null);

export function useDemoWalletPortal() {
  const target = useContext(DemoWalletPageContext)?.portalTarget;
  return (content) => target ? createPortal(content, target) : null;
}

export function useDemoWalletPageClose(onClose) {
  return useContext(DemoWalletPageContext)?.closePages ?? onClose;
}
