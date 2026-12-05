import Link from 'next/link';
import Image from 'next/image';
import { getSession } from '@/lib/auth';
import {
  IconBook2,
  IconLanguage,
  IconBrain,
  IconBookmarks,
  IconFileText,
  IconSparkles,
  IconArrowRight,
  IconFlask,
  IconFileExport,
  IconStar,
  IconArrowsSort,
  IconDeviceMobile,
  IconTrophy,
} from '@tabler/icons-react';
import LayoutWrapper from '@/components/layout-wrapper';

export const metadata = {
  title: 'About | BookBuddy',
  description:
    'Learn how BookBuddy helps you read English books and research papers while mastering vocabulary in Tamil or Sinhala.',
};

const features = [
  {
    icon: IconFileText,
    title: 'In-App PDF Reader & Page Sync',
    description:
      'Read your PDFs directly inside BookBuddy and calibrate printed-book page offsets so every highlight matches your physical copy.',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  {
    icon: IconLanguage,
    title: 'Instant Translation & Context',
    description:
      'Highlight any word or passage to get instant Tamil or Sinhala translations alongside dictionary definitions and contextual meanings.',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
  },
  {
    icon: IconBookmarks,
    title: 'Page-Tracked Curation',
    description:
      'Save decoded vocabulary organized by page number with quick inline page editing and instant filtering across every book.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    icon: IconBrain,
    title: 'Gemini AI Companion & Insights',
    description:
      'Chat with your bilingual AI tutor about any book and get automatic AI book summaries and inspired reflection quotes on your dashboard.',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    icon: IconTrophy,
    title: 'Completion & .5-Star Ratings',
    description:
      'Get friendly near-end reading prompts, earn the red Finished stamp in your library, and leave half-star ratings from 0.5 to 5.0.',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  {
    icon: IconArrowsSort,
    title: 'Drag-and-Drop Bookshelf',
    description:
      'Rearrange your private archive with smooth 2D grid sorting and visual drop guides, synced automatically across all your devices.',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  {
    icon: IconSparkles,
    title: 'Word Pool & Daily Archive',
    description:
      'Review every word you have deciphered across all books and papers inside one unified vocabulary pool and live dashboard.',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
  },
  {
    icon: IconFlask,
    title: 'Researcher Mode & PDF Exports',
    description:
      'Enable Academic Research collections for scholarly papers alongside your books, and export translations or notes into selectable PDFs.',
    color: 'text-fuchsia-600',
    bg: 'bg-fuchsia-50',
  },
  {
    icon: IconDeviceMobile,
    title: 'Installable Mobile PWA',
    description:
      'Add BookBuddy to your phone home screen for a fast, full-width reading workspace tailored for distraction-free study anywhere.',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
];

const journey = [
  {
    step: '01',
    title: 'Add a Book or Paper',
    body: 'Search by title or author to pull cover art and page counts, while Gemini AI prepares concise book highlights and quotes.',
  },
  {
    step: '02',
    title: 'Upload & Calibrate Your PDF',
    body: 'Attach your PDF copy and optionally set your printed page offset so tracked page numbers stay accurate from cover to cover.',
  },
  {
    step: '03',
    title: 'Read, Translate & Curate',
    body: 'Select any text to translate into Tamil or Sinhala, explore dictionary meanings, and save entries by page number.',
  },
  {
    step: '04',
    title: 'Ask Gemini AI & Organize',
    body: 'Chat in a natural bilingual mix to clarify tough passages, and drag covers into your preferred shelf order across devices.',
  },
  {
    step: '05',
    title: 'Finish & Rate Your Read',
    body: 'Mark books finished as you wrap up, lock progress at 100%, and save a .5-star rating right onto your library card.',
  },
];

export default async function AboutPage() {
  const session = await getSession();

  return (
    <LayoutWrapper>
      <div className="min-h-screen bg-[#F4F5F6] w-full">
        {/* ─── Hero ─── */}
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 pt-8 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20">
          <div className="mb-5 sm:mb-6">
            <span className="inline-block text-[10px] font-black font-sans uppercase tracking-[0.3em] text-[#10175b]/45 bg-[#10175b]/5 px-4 py-1.5 rounded-full">
              About BookBuddy
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold text-[#171717] tracking-tight leading-[1.08] mb-5 sm:mb-6">
            Read English.
            <br />
            <span className="text-[#10175b]">Understand Deeply.</span>
          </h1>
          <p className="text-base sm:text-xl text-slate-500 font-serif leading-relaxed max-w-3xl mb-8 sm:mb-10">
            BookBuddy is built for readers who love English literature and academic texts but think and feel in Tamil or Sinhala. It bridges reading a word and truly owning it — in your own language.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            {session ? (
              <Link
                href="/library"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#10175b] text-white rounded-2xl font-bold text-[14px] hover:bg-[#1a2066] transition-all shadow-lg shadow-[#10175b]/20 active:scale-[0.98]"
              >
                Go to My Library
                <IconArrowRight size={16} strokeWidth={2.5} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login?tab=signup"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#10175b] text-white rounded-2xl font-bold text-[14px] hover:bg-[#1a2066] transition-all shadow-lg shadow-[#10175b]/20 active:scale-[0.98]"
                >
                  Get Started Free
                  <IconArrowRight size={16} strokeWidth={2.5} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white border border-slate-200 text-[#10175b] rounded-2xl font-bold text-[14px] hover:border-[#10175b]/30 transition-all shadow-sm"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </section>

        {/* ─── What is BookBuddy ─── */}
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 pb-12 sm:pb-16 lg:pb-20">
          <div className="bg-[#10175b] rounded-[24px] sm:rounded-[32px] p-6 sm:p-10 md:p-14 text-white relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />
            <div className="absolute -bottom-16 -left-10 w-80 h-80 bg-white/3 rounded-full pointer-events-none" />
            <div className="relative z-10 max-w-2xl">
              <p className="text-[11px] font-black font-sans uppercase tracking-[0.3em] text-white/45 mb-3 sm:mb-4">
                The Mission
              </p>
              <h2 className="text-2xl sm:text-4xl font-serif font-bold leading-tight mb-4 sm:mb-5">
                Language should never be a wall between you and a great story.
              </h2>
              <p className="text-white/75 text-sm sm:text-base leading-relaxed">
                Millions of readers and researchers across Sri Lanka and South India engage with English books and papers every day — yet storing, recalling, and internalizing new vocabulary works best when anchored in your mother tongue. BookBuddy unifies PDF reading, translation, curation, shelf organization, and AI assistance in one calm archive.
              </p>
            </div>
          </div>
        </section>

        {/* ─── Features ─── */}
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 pb-12 sm:pb-16 lg:pb-20">
          <div className="flex items-center justify-between mb-6 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#171717]">
              Current Features &amp; Setup
            </h2>
            <div className="h-px flex-1 bg-slate-200 ml-5 sm:ml-8" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white border border-slate-100 rounded-2xl p-5 sm:p-6 hover:border-slate-200 hover:shadow-sm transition-all group"
              >
                <div className={`w-10 h-10 ${f.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <f.icon size={20} className={f.color} />
                </div>
                <h3 className="text-[15px] font-bold text-[#171717] mb-2 group-hover:text-[#10175b] transition-colors">
                  {f.title}
                </h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── How It Works ─── */}
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 pb-12 sm:pb-16 lg:pb-20">
          <div className="flex items-center justify-between mb-6 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#171717]">How it works</h2>
            <div className="h-px flex-1 bg-slate-200 ml-5 sm:ml-8" />
          </div>
          <div className="space-y-3">
            {journey.map((item, i) => (
              <div
                key={item.step}
                className="flex items-start sm:items-center gap-3.5 sm:gap-5 bg-white border border-slate-100 rounded-2xl px-4 py-4 sm:px-6 sm:py-5 hover:border-slate-200 hover:shadow-sm transition-all"
              >
                <div className="shrink-0 text-[11px] font-black font-sans text-[#10175b]/35 tracking-widest pt-0.5 sm:pt-0 w-6 sm:w-7">
                  {item.step}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-bold text-[#171717] mb-1">{item.title}</h3>
                  <p className="text-[13px] text-slate-500 leading-relaxed">{item.body}</p>
                </div>
                {i < journey.length - 1 ? (
                  <div className="ml-auto shrink-0 self-center hidden xs:block sm:block">
                    <IconArrowRight size={14} className="text-slate-300" />
                  </div>
                ) : (
                  <div className="ml-auto shrink-0 self-center">
                    <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center">
                      <IconStar size={11} className="text-amber-600" strokeWidth={2.5} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ─── Languages ─── */}
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 pb-12 sm:pb-16 lg:pb-20">
          <div className="bg-[#EBECEF] rounded-[24px] sm:rounded-[32px] p-6 sm:p-10 md:p-14">
            <p className="text-[11px] font-black font-sans uppercase tracking-[0.3em] text-[#10175b]/45 mb-3 sm:mb-4">
              Supported Languages
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#171717] mb-6 sm:mb-8">
              Built for South Asian readers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200">
                <p className="text-2xl sm:text-3xl mb-2.5 sm:mb-3 font-bold">தமிழ்</p>
                <h3 className="text-base font-bold text-[#171717] mb-1">Tamil</h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">
                  Full translation, PDF export fonts, and bilingual AI support for Tamil-speaking readers from Sri Lanka, Tamil Nadu, and beyond.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200">
                <p className="text-2xl sm:text-3xl mb-2.5 sm:mb-3 font-bold">සිංහල</p>
                <h3 className="text-base font-bold text-[#171717] mb-1">Sinhala</h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">
                  Full translation, PDF export fonts, and bilingual AI support for Sinhalese readers — making English literature and research effortless to master.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── CTA ─── */}
        {!session && (
          <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 pb-16 sm:pb-24 text-center">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#171717] mb-3 sm:mb-4">
              Start reading smarter today.
            </h2>
            <p className="text-slate-500 font-serif italic text-base sm:text-lg mb-6 sm:mb-8">
              Free to use. No credit card required.
            </p>
            <Link
              href="/login?tab=signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-9 py-4 bg-[#10175b] text-white rounded-2xl font-bold text-[15px] hover:bg-[#1a2066] transition-all shadow-lg shadow-[#10175b]/20 active:scale-[0.98]"
            >
              Create Your Account
              <IconArrowRight size={16} strokeWidth={2.5} />
            </Link>
          </section>
        )}

        {/* ─── Footer ─── */}
        <footer className="border-t border-slate-200 py-8">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 md:px-12 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center">
              <Image
                src="/footer.png"
                alt="BookBuddy"
                width={140}
                height={30}
                className="object-contain h-8 w-auto"
              />
            </div>
            <p className="text-[11px] font-sans text-slate-400">
              © {new Date().getFullYear()} BookBuddy. Built by{' '}
              <a
                href="https://www.linkedin.com/in/saanusan/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#10175b] underline decoration-slate-300 underline-offset-2 transition-colors"
              >
                P.K. Saanu
              </a>
              .
            </p>
          </div>
        </footer>
      </div>
    </LayoutWrapper>
  );
}
