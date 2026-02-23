"use client";

import { useState } from "react";
import Link from "next/link";
import { Link2, Plus, Copy, BarChart2, LogOut } from "lucide-react";

// Mock Data for UI Designing
const MOCK_URLS = [
    { id: 1, hash: "uM9ByvojkI", original_url: "https://news.ycombinator.com", created_at: "2026-02-23T16:05:57.170362Z" },
    { id: 2, hash: "rX7AqpnX1z", original_url: "https://github.com/google/uuid", created_at: "2026-02-21T10:12:33.000Z" }
];

export default function DashboardPage() {
    const [newUrl, setNewUrl] = useState("");

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Create short URL for:", newUrl);
        setNewUrl("");
    };

    const copyToClipboard = (hash: string) => {
        navigator.clipboard.writeText(`http://localhost:8081/${hash}`);
        alert("Copied to clipboard!");
    };

    return (
        <div className="min-h-screen flex flex-col">
            {/* Top Navbar */}
            <nav className="flex items-center justify-between p-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <Link2 className="w-6 h-6 text-blue-500" />
                    <span className="text-xl font-bold text-white">LinkForge</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-slate-300">hello@example.com</span>
                    <button className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-slate-800">
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </nav>

            <main className="flex-1 p-6 md:p-12 max-w-6xl mx-auto w-full">
                {/* Header & Create URL Form */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">Your Dashboard</h1>
                        <p className="text-slate-400">Manage and track your shortened URLs.</p>
                    </div>

                    <form onSubmit={handleCreate} className="flex w-full md:w-auto gap-2">
                        <input
                            type="url"
                            value={newUrl}
                            onChange={(e) => setNewUrl(e.target.value)}
                            placeholder="https://very-long-url.com/xyz..."
                            className="flex-1 md:w-80 px-4 py-3 rounded-lg bg-slate-900/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            required
                        />
                        <button
                            type="submit"
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg shadow-lg flex items-center gap-2 transition-all"
                        >
                            <Plus className="w-5 h-5" /> Shorten
                        </button>
                    </form>
                </div>

                {/* URLs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {MOCK_URLS.map((url) => (
                        <div key={url.id} className="glass-card p-6 rounded-2xl flex flex-col h-full hover:border-blue-500/30 transition-colors group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="truncate pr-4">
                                    <a href={url.original_url} target="_blank" rel="noopener noreferrer" className="text-slate-300 font-medium hover:text-blue-400 truncate block text-sm mb-1 transition-colors">
                                        {url.original_url}
                                    </a>
                                    <span className="text-xs text-slate-500">{new Date(url.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="mt-auto pt-4 border-t border-white/5 space-y-4">
                                <div className="flex items-center justify-between bg-black/20 rounded-lg p-3">
                                    <span className="text-blue-400 font-mono font-medium tracking-wider truncate mr-2">
                                        /{url.hash}
                                    </span>
                                    <button
                                        onClick={() => copyToClipboard(url.hash)}
                                        className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"
                                        title="Copy short link"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </div>

                                <Link
                                    href={`/dashboard/${url.hash}`}
                                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-colors border border-white/5 group-hover:border-blue-500/20"
                                >
                                    <BarChart2 className="w-4 h-4 text-violet-400" /> View Analytics
                                </Link>
                            </div>
                        </div>
                    ))}

                    {/* Empty state for when no URLs exist */}
                    {MOCK_URLS.length === 0 && (
                        <div className="col-span-full py-12 text-center border border-dashed border-slate-700 rounded-2xl bg-slate-900/20">
                            <Link2 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-slate-300 mb-1">No links yet</h3>
                            <p className="text-sm text-slate-500">Shorten your first URL to get started.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
