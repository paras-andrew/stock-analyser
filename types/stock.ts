export interface StockQuote {
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    currency: string;
    name?: string;
    exchange?: string;
    timestamp?: number;
}

export interface Candle {
    time: string; // ISO date string
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
}

export interface StockSearchResult {
    symbol: string;
    name: string;
    exchange: string;
    country: string;
    currency: string;
}

export interface StockClient {
    search(query: string): Promise<StockSearchResult[]>;
    getQuote(symbol: string): Promise<StockQuote>;
    getHistory(symbol: string, range: '1d' | '1w' | '1m' | '1y'): Promise<Candle[]>;
}
