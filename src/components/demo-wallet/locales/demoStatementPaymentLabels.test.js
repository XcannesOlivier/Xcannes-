import { expect, it } from "vitest";
import config from "../../../../next-i18next.config";
import { getDemoStatementPaymentLabel } from "./demoStatementPaymentLabels";

it("uses complete localized payment labels and keeps the counterparty intact", () => {
  const counterparty = "Sofía García $&";
  for (const locale of config.i18n.locales) {
    for (const incoming of [true, false]) {
      const label = getDemoStatementPaymentLabel(locale, incoming, counterparty);
      expect(label, locale).toContain(counterparty);
      expect(label, locale).not.toContain("{{party}}");
      expect(label, locale).not.toBe(counterparty);
      if (locale !== "en") {
        expect(label, locale).not.toBe(getDemoStatementPaymentLabel("en", incoming, counterparty));
      }
    }
  }

  expect(getDemoStatementPaymentLabel("es", false, counterparty)).toBe("Enviado a Sofía García $&");
  expect(getDemoStatementPaymentLabel("es", true, "Payroll")).toBe("Recibido de Payroll");
  expect(getDemoStatementPaymentLabel("es", false)).toBe("Enviado");
  expect(getDemoStatementPaymentLabel("ar-AE", true, counterparty)).toBe(getDemoStatementPaymentLabel("ar", true, counterparty));
  expect(getDemoStatementPaymentLabel("unsupported", true, counterparty)).toBe("Received from Sofía García $&");
});
