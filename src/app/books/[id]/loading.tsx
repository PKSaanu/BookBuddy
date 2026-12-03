import LayoutWrapper from '@/components/layout-wrapper';

export default function BookLoading() {
  return (
    <LayoutWrapper disableScroll={true}>
      <div className="flex h-[calc(100vh-80px)] md:h-screen w-full overflow-hidden relative">
        <div className="flex-1 h-full overflow-y-auto md:px-12 md:py-10 xl:px-16 xl:py-12 relative animate-pulse">
          
          {/* Skeleton Mobile Ribbon (6 buttons matching Back, Edit, Notes, Delete, Finish, %) */}
          <div className="md:hidden flex w-full bg-[#10175b]/15 h-[56px] border-b border-slate-200">
            <div className="flex-1 border-r border-white/20" />
            <div className="flex-1 border-r border-white/20" />
            <div className="flex-1 border-r border-white/20" />
            <div className="flex-1 border-r border-white/20" />
            <div className="flex-1 border-r border-white/20" />
            <div className="flex-1 bg-[#0f766e]/30" />
          </div>
          
          <div className="px-5 py-8 md:p-0">
            <div className="max-w-[900px] mx-auto">
              
              {/* Book Header Section Skeleton */}
              <div className="mb-8">
                <div className="hidden md:flex items-center justify-between w-full mb-6">
                  <div className="h-4 w-28 bg-slate-200 rounded-md" />
                  <div className="flex items-center gap-3 md:gap-4">
                    <div className="h-8 w-24 bg-white border-2 border-slate-200 rounded-full" />
                    <div className="h-8 w-20 bg-white border-2 border-slate-200 rounded-full" />
                    <div className="h-8 w-8 bg-red-50 rounded-full border border-red-100" />
                    <div className="h-8 w-28 bg-white border-2 border-slate-200 rounded-full" />
                    <div className="h-8 w-14 bg-[#0f766e]/25 rounded-full" />
                    <div className="h-8 w-28 bg-[#10175b]/20 rounded-full" />
                  </div>
                </div>

                <div className="flex flex-col border-b border-slate-200/50 pb-8">
                  <div className="h-10 sm:h-14 md:h-16 w-3/4 max-w-xl bg-slate-200 rounded-2xl mb-4" />
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                    <div className="h-5 w-44 bg-slate-200 rounded-md" />
                    <div className="h-4 w-32 bg-slate-200/70 rounded-md" />
                  </div>

                  {/* AI Book Description Box Skeleton */}
                  <div className="mt-4 max-w-2xl bg-white/70 border border-slate-200/70 rounded-xl px-4 py-3 space-y-2">
                    <div className="h-3.5 w-full bg-slate-200/70 rounded-md" />
                    <div className="h-3.5 w-4/5 bg-slate-200/50 rounded-md" />
                  </div>
                </div>
              </div>

              {/* Translation Interactive Panel Skeleton */}
              <div className="mb-12">
                <div className="bg-[#EBECEF] rounded-[24px] sm:rounded-[32px] p-5 sm:p-8 md:p-10 min-h-[140px] sm:min-h-[200px] flex flex-col justify-between">
                  <div>
                    <div className="h-3 w-24 bg-slate-300/70 rounded-md mb-2" />
                    <div className="h-[55px] sm:h-[75px] border-b border-slate-300/80 flex items-center">
                      <div className="h-6 sm:h-9 w-56 sm:w-72 bg-slate-300/40 rounded-lg" />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-between pt-5 sm:pt-6 gap-4 sm:gap-0 mt-auto">
                    <div className="h-10 sm:h-11 w-full sm:w-52 bg-white/80 rounded-full border border-slate-200" />
                    <div className="h-12 sm:h-14 w-full sm:w-36 bg-[#10175b]/30 rounded-[16px]" />
                  </div>
                </div>
              </div>

              {/* Saved Curation List Skeleton */}
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="h-3.5 w-36 bg-[#10175b]/20 rounded-full" />
                  <div className="h-[1px] flex-1 bg-[#10175b]/10 ml-4 md:ml-8" />
                </div>
                
                {/* Search & Flashcards Bar Skeleton */}
                <div className="mb-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="h-12 bg-white border border-slate-200 rounded-[18px] flex-1" />
                  <div className="h-12 w-full sm:w-52 bg-[#10175b]/20 rounded-[18px] shrink-0" />
                </div>

                {/* Page Group Header Skeleton */}
                <div className="flex items-center gap-4 mb-5">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-200" />
                  <div className="h-3 w-16 bg-slate-200 rounded-full" />
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-200" />
                </div>
                
                {/* Curation List Items Skeleton */}
                <div className="divide-y divide-slate-100">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="py-4 sm:py-5 -mx-4 px-4 flex justify-between items-start gap-4">
                      <div className="flex-1 space-y-2.5">
                        <div className="h-5 w-2/5 bg-slate-200 rounded-md" />
                        <div className="h-5 w-3/5 bg-slate-100 rounded-md" />
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <div className="h-3 w-24 bg-slate-100 rounded-full" />
                          <div className="h-5 w-14 bg-slate-100 border border-slate-200/70 rounded-md" />
                          <div className="h-3 w-24 bg-slate-100 rounded-full" />
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="h-3 w-16 bg-slate-100 rounded-md" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination Skeleton */}
                <div className="mt-12 pt-8 border-t border-slate-200/70 flex items-center justify-center gap-1.5 sm:gap-2">
                  <div className="h-8 sm:h-9 w-8 sm:w-9 bg-white border border-slate-200 rounded-xl" />
                  <div className="h-8 sm:h-9 w-8 sm:w-9 bg-[#10175b]/20 rounded-xl" />
                  <div className="h-8 sm:h-9 w-8 sm:w-9 bg-white border border-slate-200 rounded-xl" />
                  <div className="h-8 sm:h-9 w-8 sm:w-9 bg-white border border-slate-200 rounded-xl" />
                  <div className="h-8 sm:h-9 w-8 sm:w-9 bg-white border border-slate-200 rounded-xl" />
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}
