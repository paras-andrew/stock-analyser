"use client";

import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StockSearchResult } from '@/types/stock';
import { searchStocks } from '@/app/actions'; // We will create this server action

interface StockSearchProps {
    onSelect: (symbol: string) => void;
}

export function StockSearch({ onSelect }: StockSearchProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<StockSearchResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                setIsLoading(true);
                try {
                    const data = await searchStocks(query);
                    setResults(data);
                    setIsOpen(true);
                } catch (error) {
                    console.error(error);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setResults([]);
                setIsOpen(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    return (
        <div ref={wrapperRef} className="relative w-full max-w-md z-50">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search stocks (e.g., AAPL, BMW.DE)..."
                    className="w-full h-10 pl-9 pr-4 rounded-full bg-secondary/50 border border-transparent focus:border-primary/20 focus:bg-background focus:ring-2 focus:ring-primary/10 transition-all outline-none text-sm"
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                />
                {query && (
                    <button
                        onClick={() => setQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded-full"
                    >
                        <X className="h-3 w-3 text-muted-foreground" />
                    </button>
                )}
            </div>

            {isOpen && (results.length > 0 || isLoading) && (
                <div className="absolute top-full mt-2 w-full bg-popover/80 backdrop-blur-xl border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    {isLoading ? (
                        <div className="p-4 text-center text-xs text-muted-foreground">Searching...</div>
                    ) : (
                        <div className="max-h-[300px] overflow-y-auto py-1">
                            {results.map((result) => (
                                <button
                                    key={result.symbol}
                                    onClick={() => {
                                        onSelect(result.symbol);
                                        setQuery('');
                                        setIsOpen(false);
                                    }}
                                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors text-left group"
                                >
                                    <div>
                                        <div className="font-bold text-sm group-hover:text-primary transition-colors">{result.symbol}</div>
                                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">{result.name}</div>
                                    </div>
                                    <div className="text-xs font-mono text-muted-foreground bg-secondary px-2 py-1 rounded">
                                        {result.exchange}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
