"use client";

import { useState } from "react";

export function useDemoConvertForm({
  defaultBaseCurrency = "",
  defaultQuoteCurrency = "",
  defaultAmount = "",
} = {}) {
  const [convertBaseCurrency, setConvertBaseCurrency] =
    useState(defaultBaseCurrency);
  const [convertQuoteCurrency, setConvertQuoteCurrency] =
    useState(defaultQuoteCurrency);
  const [convertAmount, setConvertAmount] = useState(defaultAmount);
  const [convertProcessing, setConvertProcessing] = useState(false);

  return {
    convertBaseCurrency,
    setConvertBaseCurrency,
    convertQuoteCurrency,
    setConvertQuoteCurrency,
    convertAmount,
    setConvertAmount,
    convertProcessing,
    setConvertProcessing,
  };
}
