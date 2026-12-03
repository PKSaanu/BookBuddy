import LayoutWrapper from '@/components/layout-wrapper';

export default function SettingsLoading() {
  return (
    <LayoutWrapper>
      <div className="max-w-[1400px] mx-auto p-10 lg:p-16 min-h-full flex flex-col xl:flex-row gap-16 xl:gap-24 relative animate-pulse w-full">
        
        {/* Main Content Area Skeleton */}
        <div className="flex-1 space-y-20 max-w-4xl pt-8">
          {/* Section 1: Preferred Translation */}
          <section>
            <div className="flex items-center justify-between mb-8 gap-4">
              <div className="h-10 w-64 bg-slate-200 rounded-xl" />
              <div className="h-3 w-28 bg-slate-200/70 rounded-full hidden sm:block" />
            </div>

            <div className="bg-[#EBECEC] rounded-[24px] p-8 sm:p-[64px] border border-slate-200/50">
              <div className="max-w-2xl space-y-3 mb-10">
                <div className="h-4 w-full max-w-lg bg-slate-300/60 rounded-md" />
                <div className="h-4 w-3/4 max-w-sm bg-slate-300/40 rounded-md" />
              </div>

              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex-1 bg-white p-10 rounded-[20px] border-2 border-slate-200 h-32 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="h-7 w-24 bg-slate-200 rounded-lg" />
                    <div className="w-6 h-6 rounded-full bg-[#10175b]/20" />
                  </div>
                  <div className="h-4 w-16 bg-slate-100 rounded-md" />
                </div>
                <div className="flex-1 bg-white p-10 rounded-[20px] border-2 border-slate-200 h-32 flex flex-col justify-between">
                  <div className="h-7 w-24 bg-slate-200 rounded-lg" />
                  <div className="h-4 w-16 bg-slate-100 rounded-md" />
                </div>
              </div>
            </div>
          </section>

          <div className="w-16 h-[2px] bg-slate-200" />

          {/* Section 2: Security */}
          <section>
            <div className="flex items-center justify-between mb-8 gap-4">
              <div className="h-10 w-40 bg-slate-200 rounded-xl" />
              <div className="h-3 w-24 bg-slate-200/70 rounded-full hidden sm:block" />
            </div>

            <div className="space-y-10">
              <div className="space-y-3">
                <div className="h-3 w-28 bg-slate-200 rounded-full" />
                <div className="w-full h-16 bg-[#EBECEC] border border-slate-300/50" />
              </div>
              <div className="space-y-3">
                <div className="h-3 w-36 bg-slate-200 rounded-full" />
                <div className="w-full h-16 bg-[#EBECEC] border border-slate-300/50" />
              </div>
            </div>
          </section>

          <div className="w-16 h-[2px] bg-slate-200" />

          {/* Section 3: Platform Features */}
          <section>
            <div className="flex items-center justify-between mb-8 gap-4">
              <div className="h-10 w-56 bg-slate-200 rounded-xl" />
              <div className="h-3 w-20 bg-slate-200/70 rounded-full hidden sm:block" />
            </div>

            <div className="bg-[#EBECEC] rounded-[24px] p-[40px] sm:p-[64px] border border-slate-200/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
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
        <div className="xl:w-[420px] shrink-0 pt-8 flex flex-col min-h-full gap-16 pb-32 xl:pb-0">
          {/* Profile Card Skeleton */}
          <div className="bg-slate-100/80 rounded-[32px] p-12 text-center h-[460px] flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-40 bg-slate-200/50" />
            <div className="relative mb-8 w-36 h-36 rounded-[28px] bg-slate-200 border-4 border-[#F4F5F6]" />
            <div className="h-8 w-40 bg-slate-200 rounded-xl mb-4 z-10" />
            <div className="h-3 w-32 bg-slate-200 rounded-full mb-10 z-10" />
            <div className="flex items-center justify-center gap-12 pt-8 border-t border-slate-200 w-4/5 mx-auto z-10">
              <div className="flex flex-col items-center">
                <div className="h-8 w-16 bg-slate-200 rounded-lg mb-2" />
                <div className="h-2 w-10 bg-slate-200 rounded-full" />
              </div>
              <div className="flex flex-col items-center">
                <div className="h-8 w-16 bg-slate-200 rounded-lg mb-2" />
                <div className="h-2 w-10 bg-slate-200 rounded-full" />
              </div>
            </div>
          </div>

          <div className="rounded-[32px] p-10 h-[280px] bg-red-50 flex flex-col items-start border border-red-100">
            <div className="h-4 w-32 bg-red-200 rounded-full mb-8" />
            <div className="h-3 w-full bg-red-100 rounded-md mb-3" />
            <div className="h-3 w-4/5 bg-red-100 rounded-md mb-10" />
            <div className="mt-auto w-full h-14 bg-red-100 rounded-xl" />
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}
