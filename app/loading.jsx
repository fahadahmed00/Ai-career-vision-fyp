const GlobalLoading = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050816] text-center px-6 py-12">
      <div className="relative flex items-center justify-center w-56 h-56 rounded-full bg-white/5 border border-white/10 shadow-[0_0_80px_rgba(59,130,246,0.25)] overflow-hidden">
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-sky-500/30 via-violet-500/20 to-fuchsia-500/20 animate-pulse" />
        <div className="relative flex items-center justify-center w-40 h-40 rounded-full bg-slate-950/90 border border-white/10 shadow-lg">
          <div className="w-16 h-16 rounded-full border-4 border-t-blue-400 border-slate-700 animate-spin" />
        </div>
      </div>

      <div className="mt-10 max-w-xl space-y-4">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
          Loading your AI career experience...
        </h1>
        <p className="text-sm md:text-base text-slate-300 leading-7">
          Hang tight — we are fetching industry insights, preparing smart recommendations, and warming up your next feature.
        </p>
        <div className="flex items-center justify-center gap-3 text-xs uppercase tracking-[0.3em] font-semibold text-slate-400">
          <span className="inline-flex h-3 w-3 rounded-full bg-sky-400 animate-pulse" />
          <span>Industry data</span>
          <span className="inline-flex h-3 w-3 rounded-full bg-fuchsia-400 animate-pulse" style={{ animationDelay: '150ms' }} />
          <span>Career AI</span>
          <span className="inline-flex h-3 w-3 rounded-full bg-emerald-400 animate-pulse" style={{ animationDelay: '300ms' }} />
          <span>Voice interview</span>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoading;
