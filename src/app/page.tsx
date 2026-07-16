import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-5xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-brand-400">
          Smart PR Platform
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 w-full max-w-5xl">
        <Link href="/dashboard" className="group rounded-xl border border-slate-700 bg-slate-800/50 p-6 shadow-lg backdrop-blur-sm transition-all hover:border-slate-500 hover:bg-slate-800/80 cursor-pointer block">
          <h2 className="mb-3 text-2xl font-semibold">Admin Dashboard <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">-&gt;</span></h2>
          <p className="m-0 text-sm opacity-70">Manage tenants, screens, contents, and settings.</p>
        </Link>
        <Link href="/screen/screen-001" className="group rounded-xl border border-slate-700 bg-slate-800/50 p-6 shadow-lg backdrop-blur-sm transition-all hover:border-slate-500 hover:bg-slate-800/80 cursor-pointer block">
          <h2 className="mb-3 text-2xl font-semibold">Kiosk Mode <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">-&gt;</span></h2>
          <p className="m-0 text-sm opacity-70">Launch the interactive touchscreen interface.</p>
        </Link>
        <Link href="/screen/screen-001" className="group rounded-xl border border-slate-700 bg-slate-800/50 p-6 shadow-lg backdrop-blur-sm transition-all hover:border-slate-500 hover:bg-slate-800/80 cursor-pointer block">
          <h2 className="mb-3 text-2xl font-semibold">Digital Signage <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">-&gt;</span></h2>
          <p className="m-0 text-sm opacity-70">Start the auto-sliding content playlist.</p>
        </Link>
      </div>
    </main>
  );
}
