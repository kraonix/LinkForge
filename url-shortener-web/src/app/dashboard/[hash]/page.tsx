"use client";

import Link from "next/link";
import { ArrowLeft, Globe2, MousePointerClick, CalendarDays, Loader2, AlertCircle } from "lucide-react";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    BarChart, Bar, Cell
} from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

export default function AnalyticsDashboard({ params }: { params: { hash: string } }) {
    const hash = params.hash;

    const { data: stats, isLoading, error } = useQuery({
        queryKey: ['analytics', hash],
        queryFn: () => api.get(`/urls/${hash}/analytics`)
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500 mr-3" />
                Loading analytics...
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="glass-card p-8 rounded-2xl flex flex-col items-center text-center max-w-sm">
                    <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
                    <h2 className="text-xl font-bold text-white mb-2">Failed to load</h2>
                    <p className="text-slate-400 mb-6">We couldn&apos;t fetch the analytics for this URL. Are you sure you own it?</p>
                    <Link href="/dashboard" className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors">
                        Return to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    // Transform data for Recharts
    const timeSeriesData = Object.entries(stats.by_date || {}).map(([date, clicks]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        clicks
    }));

    const geographicData = (Object.entries(stats.by_country || {}) as [string, number][])
        .sort(([, a], [, b]) => b - a)
        .map(([country, clicks]) => ({
            name: country,
            clicks
        }));

    return (
        <div className="min-h-screen flex flex-col pt-8">
            <main className="flex-1 p-6 md:p-12 max-w-7xl mx-auto w-full">
                {/* Header & Navigation */}
                <div className="mb-10">
                    <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white mb-6 transition-colors group">
                        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                    </Link>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                                Analytics Report
                                <span className="px-3 py-1 text-sm bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full font-mono">
                                    /{hash}
                                </span>
                            </h1>
                            <p className="text-slate-400">Real-time engagement metrics for your shortened link.</p>
                        </div>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors"></div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-400 mb-1">Total Clicks</p>
                                <h3 className="text-4xl font-bold text-white tracking-tight">{(stats.total_clicks || 0).toLocaleString()}</h3>
                            </div>
                            <div className="p-4 bg-blue-500/10 rounded-xl text-blue-400">
                                <MousePointerClick className="w-8 h-8" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-colors"></div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-400 mb-1">Unique Countries</p>
                                <h3 className="text-4xl font-bold text-white tracking-tight">{Object.keys(stats.by_country || {}).length}</h3>
                            </div>
                            <div className="p-4 bg-violet-500/10 rounded-xl text-violet-400">
                                <Globe2 className="w-8 h-8" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-colors"></div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-400 mb-1">Active Days</p>
                                <h3 className="text-4xl font-bold text-white tracking-tight">{Object.keys(stats.by_date || {}).length}</h3>
                            </div>
                            <div className="p-4 bg-emerald-500/10 rounded-xl text-emerald-400">
                                <CalendarDays className="w-8 h-8" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Container */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Time Series Chart */}
                    <div className="glass-card p-6 md:p-8 rounded-2xl w-full">
                        <h3 className="text-lg font-semibold text-white mb-6">Traffic Over Time</h3>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={timeSeriesData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                                    <RechartsTooltip
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }}
                                        itemStyle={{ color: '#3b82f6' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="clicks"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        dot={{ fill: '#0f172a', stroke: '#3b82f6', strokeWidth: 2, r: 4 }}
                                        activeDot={{ r: 6, fill: '#3b82f6' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Geographic Chart */}
                    <div className="glass-card p-6 md:p-8 rounded-2xl w-full">
                        <h3 className="text-lg font-semibold text-white mb-6">Top Geographic Locations</h3>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={geographicData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                    <XAxis type="number" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                                    <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fill: '#f8fafc', fontWeight: 500 }} tickLine={false} axisLine={false} />
                                    <RechartsTooltip
                                        cursor={{ fill: '#1e293b' }}
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }}
                                    />
                                    <Bar dataKey="clicks" radius={[0, 4, 4, 0]} barSize={32}>
                                        {geographicData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

            </main>
        </div>
    );
}
