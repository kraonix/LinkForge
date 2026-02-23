"use client";

import Link from "next/link";
import { ArrowLeft, Globe2, MousePointerClick, CalendarDays } from "lucide-react";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    BarChart, Bar, Cell
} from 'recharts';

// Mock Data for UI Designing
const MOCK_STATS = {
    total_clicks: 1248,
    by_country: {
        "US": 450,
        "UK": 230,
        "IN": 310,
        "Unknown": 258
    },
    by_date: {
        "2026-02-21": 150,
        "2026-02-22": 420,
        "2026-02-23": 678
    }
};

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

export default function AnalyticsDashboard({ params }: { params: { hash: string } }) {
    const hash = params.hash;

    // Transform data for Recharts
    const timeSeriesData = Object.entries(MOCK_STATS.by_date).map(([date, clicks]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        clicks
    }));

    const geographicData = Object.entries(MOCK_STATS.by_country)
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
                                <h3 className="text-4xl font-bold text-white tracking-tight">{MOCK_STATS.total_clicks.toLocaleString()}</h3>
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
                                <h3 className="text-4xl font-bold text-white tracking-tight">{Object.keys(MOCK_STATS.by_country).length}</h3>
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
                                <h3 className="text-4xl font-bold text-white tracking-tight">{Object.keys(MOCK_STATS.by_date).length}</h3>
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
