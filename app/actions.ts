"use server";

import { stockClient } from '@/lib/stock-client';
import { StockSearchResult, StockQuote, Candle } from '@/types/stock';

export async function searchStocks(query: string): Promise<StockSearchResult[]> {
    return stockClient.search(query);
}

export async function getStockQuote(symbol: string): Promise<StockQuote> {
    return stockClient.getQuote(symbol);
}

export async function getStockHistory(symbol: string, range: '1d' | '1w' | '1m' | '1y'): Promise<Candle[]> {
    return stockClient.getHistory(symbol, range);
}
