"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Link2, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

export default function RegisterPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            await api.post("/register", { email, password });

            // Auto-login after registration
            const data = await api.post("/login", { email, password });
            localStorage.setItem("token", data.token);

            router.push("/dashboard");
        } catch (err: unknown) {
            const error = err as Error;
            setError(error.message || "Failed to register");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <Link href="/" className="absolute top-6 left-6 flex items-center gap-2">
                <Link2 className="w-6 h-6 text-blue-500" />
                <span className="text-xl font-bold text-white">LinkForge</span>
            </Link>

            <div className="glass-card w-full max-w-md p-8 rounded-2xl relative overflow-hidden">
                {/* Aesthetic background blob */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-violet-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

                <h2 className="text-2xl font-bold text-white mb-2 text-center relative z-10">Create an account</h2>
                <p className="text-slate-400 text-center mb-8 relative z-10">Start shortening and tracking links today.</p>

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center relative z-10">
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4 relative z-10">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white font-semibold rounded-lg shadow-[0_0_1.5rem_-0.5rem_#3b82f6] flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02]"
                    >
                        {isLoading ? "Signing Up..." : (
                            <>Sign Up <Sparkles className="w-4 h-4" /></>
                        )}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-400 relative z-10">
                    Already have an account?{" "}
                    <Link href="/login" className="text-violet-400 hover:text-violet-300 font-medium">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
