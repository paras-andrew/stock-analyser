"use client";

import { useState, useEffect } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Candle } from '@/types/stock';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface StockChartProps {
    data: Candle[];
    period: '1d' | '1w' | '1m' | '1y';
    onPeriodChange: (period: '1d' | '1w' | '1m' | '1y') => void;
    isLoading?: boolean;
}

export function StockChart({ data, period, onPeriodChange, isLoading }: StockChartProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className="h-[400px] w-full animate-pulse bg-muted/20 rounded-xl" />;

    const isPositive = data.length > 1 && data[data.length - 1].close >= data[0].close;
    const color = isPositive ? 'var(--color-chart-1)' : 'var(--color-chart-2)';

    return (
        <div className="w-full space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-muted-foreground">Price History</h3>
                <div className="flex gap-1 bg-muted/50 p-1 rounded-lg">
                    {(['1d', '1w', '1m', '1y'] as const).map((p) => (
                        <button
                            key={p}
                            onClick={() => onPeriodChange(p)}
                            className={cn(
                                "px-3 py-1 text-xs font-medium rounded-md transition-all",
                                period === p
                                    ? "bg-background shadow-sm text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {p.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="h-[400px] w-full relative group">
                {isLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm">
                        <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                )}
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="time"
                            hide
                        />
                        <YAxis
                            domain={['auto', 'auto']}
                            hide
                        />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div className="bg-popover/90 backdrop-blur-md border border-border p-3 rounded-lg shadow-xl">
                                            <p className="text-xs text-muted-foreground mb-1">
                                                {format(new Date(payload[0].payload.time), 'MMM d, h:mm a')}
                                            </p>
                                            <p className="text-lg font-bold font-mono">
                                                ${Number(payload[0].value).toFixed(2)}
                                            </p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="close"
                            stroke={color}
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorPrice)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
