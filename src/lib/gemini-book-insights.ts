import { GoogleGenerativeAI } from '@google/generative-ai';
import { db } from '@/db/db';
import { bookInsights, bookQuotes } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface GeneratedBookMeta {
  description: string;
  quotes: string[];
}

function buildArchiveCode(title: string, author: string | null | undefined, index: number): string {
  const cleanTitle = (title || 'BK').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || 'BOOK';
  const cleanAuthor = (author || 'BB').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 3) || 'LIB';
  const num = String((index + 1) * 11 + cleanTitle.length).padStart(2, '0');
  return `${num}-${cleanTitle}-${cleanAuthor}`;
}

async function callGeminiForBook(title: string, author?: string | null): Promise<GeneratedBookMeta | null> {
  const keys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2].filter(Boolean) as string[];
  if (keys.length === 0) return null;

  const prompt = `You are a refined literary curator for BookBuddy.
Book Title: "${title}"${author ? `\nAuthor: "${author}"` : ''}

Return valid JSON with exactly these keys:
{
  "description": "1 to 2 short sentences (under 185 characters total) highlighting what makes this book compelling, meaningful, or worth reading. No spoilers, no emojis, no markdown.",
  "quotes": [
    "A short, memorable quote or core thematic wisdom directly from or inspired by this book (under 140 characters, no quotation marks, no emojis).",
    "A second distinct short quote or thematic reflection from this book (under 140 characters, no quotation marks, no emojis)."
  ]
}`;

  for (const key of keys) {
    try {
      const genAI = new GoogleGenerativeAI(key);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini request timed out')), 7000)
        ),
      ]);
      const rawText = result.response.text().trim();
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned) as Partial<GeneratedBookMeta>;

      const description = typeof parsed.description === 'string' ? parsed.description.trim() : '';
      const quotes = Array.isArray(parsed.quotes)
        ? parsed.quotes
            .filter((q): q is string => typeof q === 'string' && q.trim().length > 8)
            .map((q) => q.trim().replace(/^["'“”]+|["'“”]+$/g, ''))
            .slice(0, 2)
        : [];

      if (description) {
        return { description, quotes };
      }
    } catch (err: any) {
      console.warn('Gemini book insights error:', err?.message || err);
    }
  }

  return null;
}

/**
 * Generates and stores a concise AI description and thematic book quotes for a book.
 * Safe to invoke during book creation or backfill; skips if already present.
 */
export async function generateAndSaveBookInsights(
  bookId: string,
  userId: string,
  title: string,
  author?: string | null
): Promise<{ description: string | null; quotesAdded: number }> {
  try {
    const existingInsight = await db
      .select({ id: bookInsights.id, description: bookInsights.description })
      .from(bookInsights)
      .where(eq(bookInsights.bookId, bookId))
      .limit(1);

    const existingQuotes = await db
      .select({ id: bookQuotes.id })
      .from(bookQuotes)
      .where(eq(bookQuotes.bookId, bookId))
      .limit(1);

    if (existingInsight.length > 0 && existingQuotes.length > 0) {
      return { description: existingInsight[0].description, quotesAdded: 0 };
    }

    const generated = await callGeminiForBook(title, author);
    if (!generated) {
      return { description: existingInsight[0]?.description ?? null, quotesAdded: 0 };
    }

    let savedDescription = existingInsight[0]?.description ?? null;
    if (existingInsight.length === 0 && generated.description) {
      await db
        .insert(bookInsights)
        .values({
          bookId,
          userId,
          description: generated.description,
        })
        .onConflictDoNothing();
      savedDescription = generated.description;
    }

    let quotesAdded = 0;
    if (existingQuotes.length === 0 && generated.quotes.length > 0) {
      const displayAuthor = author?.trim() ? `${author.trim()} • ${title.trim()}` : title.trim();
      await db.insert(bookQuotes).values(
        generated.quotes.map((quoteText, idx) => ({
          bookId,
          userId,
          quoteText,
          author: displayAuthor.slice(0, 255),
          archiveId: buildArchiveCode(title, author, idx),
        }))
      );
      quotesAdded = generated.quotes.length;
    }

    return { description: savedDescription, quotesAdded };
  } catch (error) {
    console.error('Failed generating book insights:', error);
    return { description: null, quotesAdded: 0 };
  }
}
