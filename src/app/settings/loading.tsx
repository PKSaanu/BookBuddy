import LayoutWrapper from '@/components/layout-wrapper';

export default function SettingsLoading() {
  return (
    <LayoutWrapper>
      <div className="w-full max-w-[1400px] mx-auto px-4 py-8 sm:px-8 sm:py-10 lg:p-16 min-h-full flex flex-col xl:flex-row gap-10 sm:gap-14 xl:gap-24 relative animate-pulse">
        
        {/* Main Content Area Skeleton */}
        <div className="w-full flex-1 space-y-12 sm:space-y-16 lg:space-y-20 max-w-4xl pt-2 sm:pt-6 xl:pt-8">
          {/* Section 1: Preferred Translation */}
          <section>
            <div className="flex items-baseline justify-between mb-5 sm:mb-8 gap-3 flex-wrap">
              <div className="h-8 sm:h-10 w-52 sm:w-64 bg-slate-200 rounded-xl" />
              <div className="h-3 w-24 bg-slate-200/70 rounded-full" />
            </div>

            <div className="bg-[#EBECEC] rounded-[20px] sm:rounded-[24px] p-5 sm:p-10 lg:p-[64px] border border-slate-200/50">
              <div className="max-w-2xl space-y-3 mb-6 sm:mb-10">
                <div className="h-4 w-full max-w-lg bg-slate-300/60 rounded-md" />
                <div className="h-4 w-3/4 max-w-sm bg-slate-300/40 rounded-md" />
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-6">
                <div className="flex-1 bg-white p-5 sm:p-8 lg:p-10 rounded-[16px] sm:rounded-[20px] border-2 border-slate-200 h-28 sm:h-32 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="h-7 w-24 bg-slate-200 rounded-lg" />
                    <div className="w-6 h-6 rounded-full bg-[#10175b]/20" />
                  </div>
                  <div className="h-4 w-16 bg-slate-100 rounded-md" />
                </div>
                <div className="flex-1 bg-white p-5 sm:p-8 lg:p-10 rounded-[16px] sm:rounded-[20px] border-2 border-slate-200 h-28 sm:h-32 flex flex-col justify-between">
                  <div className="h-7 w-24 bg-slate-200 rounded-lg" />
                  <div className="h-4 w-16 bg-slate-100 rounded-md" />
                </div>
              </div>
            </div>
          </section>

          <div className="w-16 h-[2px] bg-slate-200" />

          {/* Section 2: Security */}
          <section>
            <div className="flex items-baseline justify-between mb-5 sm:mb-8 gap-3 flex-wrap">
              <div className="h-8 sm:h-10 w-36 sm:w-40 bg-slate-200 rounded-xl" />
              <div className="h-3 w-20 bg-slate-200/70 rounded-full" />
            </div>

            <div className="space-y-8 sm:space-y-10">
              <div className="space-y-2.5 sm:space-y-3">
                <div className="h-3 w-28 bg-slate-200 rounded-full" />
                <div className="w-full h-14 sm:h-16 bg-[#EBECEC] border border-slate-300/50" />
              </div>
              <div className="space-y-2.5 sm:space-y-3">
                <div className="h-3 w-36 bg-slate-200 rounded-full" />
                <div className="w-full h-14 sm:h-16 bg-[#EBECEC] border border-slate-300/50" />
              </div>
            </div>
          </section>

          <div className="w-16 h-[2px] bg-slate-200" />

          {/* Section 3: Platform Features */}
          <section>
            <div className="flex items-baseline justify-between mb-5 sm:mb-8 gap-3 flex-wrap">
              <div className="h-8 sm:h-10 w-48 sm:w-56 bg-slate-200 rounded-xl" />
              <div className="h-3 w-20 bg-slate-200/70 rounded-full" />
            </div>

            <div className="bg-[#EBECEC] rounded-[20px] sm:rounded-[24px] p-5 sm:p-10 lg:p-[64px] border border-slate-200/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-8">
              <div className="max-w-md w-full space-y-3">
                <div className="h-7 w-44 bg-slate-300/70 rounded-lg" />
                <div className="h-3.5 w-full bg-slate-300/40 rounded-md" />
                <div className="h-3.5 w-4/5 bg-slate-300/40 rounded-md" />
              </div>
              <div className="h-6 w-11 rounded-full bg-slate-300 shrink-0" />
            </div>
          </section>
        </div>

        {/* Right Sidebar - Profile Info and Danger Zone Skeleton */}
        <div className="w-full xl:w-[420px] shrink-0 pt-2 xl:pt-8 flex flex-col min-h-full gap-8 sm:gap-12 xl:gap-16 pb-16 xl:pb-0">
          {/* Profile Card Skeleton */}
          <div className="bg-slate-100/80 rounded-[24px] sm:rounded-[32px] p-6 sm:p-10 lg:p-12 text-center h-[360px] sm:h-[440px] flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-32 sm:h-40 bg-slate-200/50" />
            <div className="relative mb-6 sm:mb-8 w-28 h-28 sm:w-36 sm:h-36 rounded-[24px] sm:rounded-[28px] bg-slate-200 border-4 border-[#F4F5F6]" />
            <div className="h-7 sm:h-8 w-40 bg-slate-200 rounded-xl mb-4 z-10" />
            <div className="h-3 w-32 bg-slate-200 rounded-full mb-8 sm:mb-10 z-10" />
            <div className="flex items-center justify-center gap-8 sm:gap-12 pt-6 sm:pt-8 border-t border-slate-200 w-full sm:w-4/5 mx-auto z-10">
              <div className="flex flex-col items-center">
                <div className="h-7 sm:h-8 w-16 bg-slate-200 rounded-lg mb-2" />
                <div className="h-2 w-10 bg-slate-200 rounded-full" />
              </div>
              <div className="flex flex-col items-center">
                <div className="h-7 sm:h-8 w-16 bg-slate-200 rounded-lg mb-2" />
                <div className="h-2 w-10 bg-slate-200 rounded-full" />
              </div>
            </div>
          </div>

          <div className="rounded-[24px] sm:rounded-[32px] p-6 sm:p-10 h-[220px] sm:h-[260px] bg-red-50 flex flex-col items-start border border-red-100">
            <div className="h-4 w-32 bg-red-200 rounded-full mb-6 sm:mb-8" />
            <div className="h-3 w-full bg-red-100 rounded-md mb-3" />
            <div className="h-3 w-4/5 bg-red-100 rounded-md mb-8 sm:mb-10" />
            <div className="mt-auto w-full h-12 sm:h-14 bg-red-100 rounded-xl" />
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}
