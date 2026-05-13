const DashboardLoading = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#080b18] text-center px-6 py-12">
      <div className="relative flex items-center justify-center w-64 h-64 rounded-full bg-slate-900/80 border border-white/10 shadow-[0_0_80px_rgba(59,130,246,0.25)] overflow-hidden">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/30 via-cyan-500/20 to-blue-500/20 animate-pulse" />
        <div className="relative flex items-center justify-center w-44 h-44 rounded-full bg-slate-950/95 border border-slate-700 shadow-2xl">
          <div className="w-20 h-20 rounded-full border-4 border-t-white border-slate-800 animate-spin" />
        </div>
      </div>

      <div className="mt-10 max-w-2xl space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
          Refreshing your Industry Insights
        </h1>
        <p className="text-sm md:text-base text-slate-300 leading-7">
          Please wait while we load the latest tailored insights for your career path. It should be ready in a few seconds.
        </p>
        <div className="flex items-center justify-center gap-4 mt-6">
          <span className="inline-flex h-3 w-3 rounded-full bg-sky-400 animate-pulse" />
          <span className="inline-flex h-3 w-3 rounded-full bg-fuchsia-400 animate-pulse" style={{ animationDelay: '150ms' }} />
          <span className="inline-flex h-3 w-3 rounded-full bg-emerald-400 animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};

export default DashboardLoading;
