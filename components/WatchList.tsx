"use client";

import { useState, useEffect } from 'react';
import { StockQuote } from '@/types/stock';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, X } from 'lucide-react';
import { getStockQuote } from '@/app/actions';

interface WatchListProps {
    watchedSymbols: string[];
    onSelect: (symbol: string) => void;
    onRemove: (symbol: string) => void;
    currentSymbol: string;
}

export function WatchList({ watchedSymbols, onSelect, onRemove, currentSymbol }: WatchListProps) {
    const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});

    useEffect(() => {
        const fetchQuotes = async () => {
            const newQuotes: Record<string, StockQuote> = {};
            for (const symbol of watchedSymbols) {
                try {
                    // In a real app, we'd batch this or use a websocket
                    const quote = await getStockQuote(symbol);
                    newQuotes[symbol] = quote;
                } catch (e) {
                    console.error(`Failed to fetch quote for ${symbol}`, e);
                }
            }
            setQuotes(newQuotes);
        };

        fetchQuotes();
        const interval = setInterval(fetchQuotes, 30000); // Update every 30s
        return () => clearInterval(interval);
    }, [watchedSymbols]);

    return (
        <div className="w-full h-full flex flex-col">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2">Watchlist</h3>
            <div className="space-y-2 flex-1 overflow-y-auto pr-2">
                {watchedSymbols.map((symbol) => {
                    const quote = quotes[symbol];
                    const isPositive = quote?.change >= 0;

                    return (
                        <div
                            key={symbol}
                            onClick={() => onSelect(symbol)}
                            className={cn(
                                "group relative p-3 rounded-xl transition-all cursor-pointer border border-transparent hover:border-border hover:bg-muted/30",
                                currentSymbol === symbol ? "bg-muted border-border shadow-sm" : ""
                            )}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-sm tracking-tight">{symbol}</span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemove(symbol);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-background rounded-full transition-opacity absolute -top-1 -right-1 shadow-sm border border-border"
                                >
                                    <X className="h-3 w-3 text-muted-foreground" />
                                </button>
                            </div>

                            {quote ? (
                                <div className="flex justify-between items-end">
                                    <span className="text-lg font-mono font-medium">
                                        {quote.price.toFixed(2)}
                                    </span>
                                    <div className={cn(
                                        "flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-md",
                                        isPositive ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                                    )}>
                                        {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                        {quote.changePercent.toFixed(2)}%
                                    </div>
                                </div>
                            ) : (
                                <div className="h-8 w-full animate-pulse bg-muted/50 rounded" />
                            )}
                        </div>
                    );
                })}

                {watchedSymbols.length === 0 && (
                    <div className="text-center py-10 text-muted-foreground text-sm">
                        Search for stocks to add them to your watchlist
                    </div>
                )}
            </div>
        </div>
    );
}
