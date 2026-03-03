"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { formatCurrency } from "@/lib/currency";

interface CurrencyContextType {
  currency: string;
  setCurrency: (c: string) => void;
  format: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: "USD",
  setCurrency: () => {},
  format: (amount) => formatCurrency(amount, "USD"),
});

export function CurrencyProvider({
  children,
  defaultCurrency = "USD",
}: {
  children: React.ReactNode;
  defaultCurrency?: string;
}) {
  const [currency, setCurrencyState] = useState(defaultCurrency);

  const setCurrency = useCallback((c: string) => {
    setCurrencyState(c);
  }, []);

  const format = useCallback(
    (amount: number) => formatCurrency(amount, currency),
    [currency]
  );

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
