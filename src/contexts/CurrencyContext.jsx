
import React, { createContext, useState, useContext } from 'react';

const CurrencyContext = createContext();

const RATES = {
  IDR: { rate: 1, symbol: 'Rp', locale: 'id-ID' },
  USD: { rate: 0.000065, symbol: '$', locale: 'en-US' }, // Rate estimasi
  EUR: { rate: 0.000060, symbol: '€', locale: 'de-DE' }, // Rate estimasi
  JPY: { rate: 0.0095, symbol: '¥', locale: 'ja-JP' },   // Rate estimasi
};

export const useCurrency = () => useContext(CurrencyContext);

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState('IDR');

  const formatPrice = (amountInIDR) => {
    const { rate, locale } = RATES[currency];
    const converted = amountInIDR * rate;
    
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'IDR' || currency === 'JPY' ? 0 : 2,
      maximumFractionDigits: currency === 'IDR' || currency === 'JPY' ? 0 : 2
    }).format(converted);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, RATES }}>
      {children}
    </CurrencyContext.Provider>
  );
};
