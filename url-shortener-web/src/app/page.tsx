import Link from "next/link";
import { Link2, Zap, BarChart3, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6">
        <div className="flex items-center gap-2">
          <Link2 className="w-8 h-8 text-blue-500" />
          <span className="text-2xl font-bold tracking-tighter text-white">
            Link<span className="text-blue-500">Forge</span>
          </span>
        </div>
        <div className="space-x-4">
          <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Login
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center mt-20">
        <div className="space-y-6 max-w-3xl">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
            Shrink your links.
            <br />
            <span className="text-gradient">Expand your reach.</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            LinkForge is a lightning-fast, highly concurrent distributed URL shortener built with Go and Next.js.
            Get detailed analytics on every click.
          </p>

          <div className="flex justify-center gap-4 pt-8">
            <Link
              href="/register"
              className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-full hover:shadow-[0_0_2rem_-0.5rem_#3b82f6] transition-all transform hover:scale-105"
            >
              Start for free
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-32">
          <div className="glass-card p-6 rounded-2xl flex flex-col items-center text-center space-y-4">
            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Blazing Fast</h3>
            <p className="text-slate-400">
              Sub-millisecond redirects powered by Go, Redis Cache-Aside, and a distributed architecture.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col items-center text-center space-y-4">
            <div className="p-3 bg-violet-500/20 rounded-xl text-violet-400">
              <BarChart3 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Deep Analytics</h3>
            <p className="text-slate-400">
              Track exactly when and where your clicks come from with our beautiful dashboard.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col items-center text-center space-y-4">
            <div className="p-3 bg-green-500/20 rounded-xl text-green-400">
              <Shield className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Rate Limited</h3>
            <p className="text-slate-400">
              Built-in Redis Token Bucket rate limiting ensures protection against DDoS and abuse.
            </p>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-slate-500 text-sm mt-auto">
        &copy; {new Date().getFullYear()} LinkForge. Built for speed.
      </footer>
    </div>
  );
}
