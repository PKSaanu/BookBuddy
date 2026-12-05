import LayoutWrapper from '@/components/layout-wrapper';

export default function DashboardLoading() {
  return (
    <LayoutWrapper>
      <div className="px-8 py-10 md:px-12 md:py-12 xl:px-24 xl:py-16 bg-[#F4F5F6] min-h-screen w-full">
        <div className="max-w-7xl mx-auto">
          {/* Header / Intro */}
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end mb-12 gap-8">
            <div className="max-w-2xl w-full">
              <p className="text-[12px] tracking-[0.2em] font-black text-slate-400 uppercase mb-4 animate-pulse">
                Welcome back, Scholar
              </p>
              <h2 className="text-5xl md:text-7xl font-serif text-[#10175b] leading-[1.1] tracking-tight">
                Your library is an <span className="italic">unwritten</span> chapter.
              </h2>
            </div>
            <div className="shrink-0 mb-2">
              <div className="w-48 h-12 bg-[#10175b]/20 rounded-xl animate-pulse flex items-center justify-center">
                <div className="w-24 h-3 bg-[#10175b]/30 rounded-full" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            {/* Huge Left Book Card (Carousel) Skeleton */}
            <div className="xl:col-span-2">
              <div className="bg-slate-200/60 rounded-[2rem] h-[420px] sm:h-[450px] md:h-[500px] w-full animate-pulse relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-300/25 to-transparent" />
                <div className="absolute top-6 right-6 flex gap-2">
                  <div className="w-6 h-2 rounded-full bg-white/60" />
                  <div className="w-2 h-2 rounded-full bg-white/40" />
                  <div className="w-2 h-2 rounded-full bg-white/40" />
                </div>
                <div className="absolute bottom-6 sm:bottom-8 md:bottom-12 left-6 sm:left-8 md:left-12 right-6 sm:right-8 md:right-12 space-y-3 sm:space-y-4">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="h-7 sm:h-8 w-32 bg-slate-300/60 rounded-full" />
                    <div className="h-7 sm:h-8 w-28 bg-slate-300/40 rounded-full" />
                    <div className="h-7 sm:h-8 w-24 bg-slate-300/30 rounded-full hidden sm:block" />
                  </div>
                  <div className="h-9 sm:h-11 md:h-12 w-3/4 bg-slate-300/70 rounded-xl" />
                  <div className="h-5 sm:h-6 w-44 bg-slate-300/45 rounded-lg" />
                  <div className="space-y-1.5 pt-1 max-w-2xl">
                    <div className="h-3 sm:h-3.5 w-full bg-slate-300/35 rounded-md" />
                    <div className="h-3 sm:h-3.5 w-4/5 bg-slate-300/30 rounded-md" />
                  </div>
                </div>
              </div>
            </div>

            {/* Split Status Column Skeleton */}
            <div className="xl:col-span-1 flex flex-col gap-6 h-[500px]">
              {/* Daily Progress Card */}
              <div className="flex-1 bg-[#10175b]/10 border border-[#10175b]/10 rounded-[2rem] w-full animate-pulse p-6 md:p-8 flex flex-col items-start">
                <div className="w-8 h-8 bg-[#10175b]/15 rounded-xl mb-4" />
                <div className="h-6 md:h-7 w-40 bg-[#10175b]/15 rounded-lg mb-3" />
                <div className="space-y-2 w-full">
                  <div className="h-3.5 w-full bg-[#10175b]/10 rounded-md" />
                  <div className="h-3.5 w-4/5 bg-[#10175b]/10 rounded-md" />
                </div>
              </div>

              {/* Archive Quote Card */}
              <div className="flex-1 bg-[#FDFCF7] border-l-8 border-[#10175b]/20 rounded-r-[2rem] rounded-l-md p-6 md:p-8 w-full animate-pulse flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div className="space-y-1.5">
                    <div className="h-2 w-16 bg-slate-200 rounded-full" />
                    <div className="h-3 w-24 bg-slate-200/80 rounded-full" />
                  </div>
                  <div className="h-4 w-14 bg-red-600/10 border border-red-600/15 rounded-sm rotate-12" />
                </div>
                <div className="space-y-2.5 py-4">
                  <div className="h-4 w-full bg-slate-200/70 rounded-md" />
                  <div className="h-4 w-5/6 bg-slate-200/70 rounded-md" />
                  <div className="h-4 w-3/5 bg-slate-200/60 rounded-md" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-[1px] w-8 bg-slate-200" />
                  <div className="h-3 w-36 bg-slate-200 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Previous Collection Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 pb-12">
            <div className="col-span-full flex justify-between items-end mb-2">
              <div className="h-3 w-40 bg-slate-200 rounded-full animate-pulse" />
              <div className="h-3 w-16 bg-slate-200 rounded-full animate-pulse" />
            </div>
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="rounded-[24px] h-56 bg-slate-200/50 border border-slate-200/50 p-8 flex flex-col justify-end animate-pulse"
              >
                <div className="bg-white/40 border border-white/50 p-4 rounded-xl space-y-2">
                  <div className="h-5 w-4/5 bg-slate-300/50 rounded-md" />
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-3 w-1/2 bg-slate-300/35 rounded-md" />
                    <div className="h-3.5 w-3.5 bg-slate-300/35 rounded-sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}
