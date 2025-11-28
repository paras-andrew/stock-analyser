"use client";

import { useState, useEffect } from 'react';
import { StockChart } from '@/components/StockChart';
import { StockSearch } from '@/components/StockSearch';
import { WatchList } from '@/components/WatchList';
import { getStockHistory, getStockQuote } from '@/app/actions';
import { Candle, StockQuote } from '@/types/stock';
import { TrendingUp, TrendingDown, RefreshCcw, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Home() {
  const [currentSymbol, setCurrentSymbol] = useState('AAPL');
  const [watchedSymbols, setWatchedSymbols] = useState<string[]>(['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN']);
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [history, setHistory] = useState<Candle[]>([]);
  const [period, setPeriod] = useState<'1d' | '1w' | '1m' | '1y'>('1d');
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLastUpdated(new Date());
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [newQuote, newHistory] = await Promise.all([
        getStockQuote(currentSymbol),
        getStockHistory(currentSymbol, period)
      ]);
      setQuote(newQuote);
      setHistory(newHistory);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (mounted) {
      fetchData();
      const interval = setInterval(fetchData, 60000); // Auto-refresh every minute
      return () => clearInterval(interval);
    }
  }, [currentSymbol, period, mounted]);

  const handleSearchSelect = (symbol: string) => {
    setCurrentSymbol(symbol);
    if (!watchedSymbols.includes(symbol)) {
      setWatchedSymbols(prev => [symbol, ...prev]);
    }
  };

  const handleRemoveWatch = (symbol: string) => {
    setWatchedSymbols(prev => prev.filter(s => s !== symbol));
    if (currentSymbol === symbol && watchedSymbols.length > 1) {
      setCurrentSymbol(watchedSymbols.find(s => s !== symbol) || '');
    }
  };

  const isPositive = quote ? quote.change >= 0 : true;

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar */}
      <aside className="w-full md:w-80 border-r border-border bg-card/30 backdrop-blur-xl flex flex-col h-[30vh] md:h-screen z-20">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <h1 className="font-bold text-lg tracking-tight">StockTracker</h1>
        </div>
        <div className="flex-1 overflow-hidden p-2">
          <WatchList
            watchedSymbols={watchedSymbols}
            onSelect={setCurrentSymbol}
            onRemove={handleRemoveWatch}
            currentSymbol={currentSymbol}
          />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-[70vh] md:h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/50 backdrop-blur-sm z-10">
          <StockSearch onSelect={handleSearchSelect} />
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="hidden md:inline">
              Last updated: {mounted && lastUpdated ? lastUpdated.toLocaleTimeString() : '--:--:--'}
            </span>
            <button
              onClick={fetchData}
              className={cn("p-2 hover:bg-muted rounded-full transition-all", isLoading && "animate-spin")}
            >
              <RefreshCcw className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Dashboard */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {quote ? (
            <div className="max-w-5xl mx-auto space-y-6">
              {/* Ticker Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <div className="flex items-baseline gap-3">
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter">{quote.symbol}</h2>
                    <span className="text-xl text-muted-foreground font-medium">{quote.name}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <span className="bg-muted px-2 py-0.5 rounded text-xs font-mono uppercase">{quote.exchange}</span>
                    <span>•</span>
                    <span>{quote.currency}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-4xl md:text-5xl font-mono font-bold tracking-tight">
                    {quote.price.toFixed(2)}
                  </div>
                  <div className={cn(
                    "flex items-center justify-end gap-2 text-lg font-medium mt-1",
                    isPositive ? "text-emerald-500" : "text-red-500"
                  )}>
                    {isPositive ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                    <span>{quote.change > 0 ? '+' : ''}{quote.change.toFixed(2)}</span>
                    <span className="opacity-50">|</span>
                    <span>{quote.changePercent.toFixed(2)}%</span>
                  </div>
                </div>
              </div>

              {/* Chart Card */}
              <div className="bg-card border border-border rounded-3xl p-6 shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
                <StockChart
                  data={history}
                  period={period}
                  onPeriodChange={setPeriod}
                  isLoading={isLoading}
                />
              </div>

              {/* Stats Grid (Placeholder for future expansion) */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                {[
                  { label: "Open", value: history.length > 0 ? history[history.length - 1].open.toFixed(2) : "-" },
                  { label: "High", value: history.length > 0 ? history[history.length - 1].high.toFixed(2) : "-" },
                  { label: "Low", value: history.length > 0 ? history[history.length - 1].low.toFixed(2) : "-" },
                  { label: "Vol", value: history.length > 0 ? (history[history.length - 1].volume ? (history[history.length - 1].volume! / 1000000).toFixed(2) + 'M' : '-') : "-" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-secondary/30 p-4 rounded-2xl border border-transparent hover:border-border transition-colors">
                    <div className="text-sm text-muted-foreground mb-1">{stat.label}</div>
                    <div className="text-xl font-mono font-semibold">{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Loading market data...
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
