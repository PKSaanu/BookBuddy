import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { getDashboardData } from '@/db/queries';
import { generateAndSaveBookInsights } from '@/lib/gemini-book-insights';
import DashboardClient from './dashboard-client';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.id) {
    redirect('/login');
  }

  const userId = session.id as string;
  const { items, runnerItems, recentItem, userVocabCount, bookQuotes, isResearcher, userName } =
    await getDashboardData(userId);
  const oldItems = items.slice(1);

  // Self-healing fallback: if a book has no AI description yet (e.g. previous AI spike),
  // retry one book in the background after sending the dashboard response.
  const bookMissingInsight = items.find((item) => item.type === 'book' && !item.aiDescription);
  if (bookMissingInsight) {
    after(async () => {
      try {
        await generateAndSaveBookInsights(
          bookMissingInsight.id,
          userId,
          bookMissingInsight.title,
          bookMissingInsight.author
        );
      } catch {
        // Non-critical: dashboard works cleanly without AI description
      }
    });
  }

  return (
    <DashboardClient
      userName={userName}
      items={items}
      runnerItems={runnerItems}
      userVocabCount={userVocabCount}
      bookQuotes={bookQuotes}
      recentItem={recentItem}
      oldItems={oldItems}
      progress={recentItem?.progress || 0}
      isResearcher={isResearcher}
    />
  );
}
