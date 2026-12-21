export function getStatementPaymentLabel(t, incoming, counterparty) {
  if (counterparty) {
    return incoming
      ? t("statement_payment_in_from", "Reçu de {{counterparty}}", { counterparty })
      : t("statement_payment_out_to", "Envoyé à {{counterparty}}", { counterparty });
  }
  return incoming
    ? t("statement_xrpl_mobile_in", "Reçu")
    : t("statement_xrpl_mobile_out", "Envoyé");
}
