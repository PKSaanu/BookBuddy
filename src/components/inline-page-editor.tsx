'use client';

import { useState, useRef, useEffect } from 'react';
import { IconCheck, IconEdit, IconLoader, IconX } from '@tabler/icons-react';

interface InlinePageEditorProps {
  pageNumber: number | null;
  maxPages?: number | null;
  onSave: (newPage: number) => Promise<{ success?: boolean; error?: string }>;
}

/**
 * Compact inline editor allowing users to fix the page number of a saved curation entry.
 */
export default function InlinePageEditor({
  pageNumber,
  maxPages,
  onSave,
}: InlinePageEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(pageNumber ? String(pageNumber) : '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(pageNumber ? String(pageNumber) : '');
  }, [pageNumber]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setValue(pageNumber ? String(pageNumber) : '');
    setError(null);
    setIsEditing(true);
  };

  const handleCancel = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setValue(pageNumber ? String(pageNumber) : '');
    setError(null);
    setIsEditing(false);
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    const parsed = parseInt(value, 10);
    if (!value.trim() || isNaN(parsed) || parsed <= 0) {
      setError('Enter page 1+');
      return;
    }

    if (maxPages && parsed > maxPages) {
      setError(`Max page is ${maxPages}`);
      return;
    }

    if (parsed === pageNumber) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const result = await onSave(parsed);
      if (result.error) {
        setError(result.error);
      } else {
        setIsEditing(false);
      }
    } catch {
      setError('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isEditing) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        title="Click to edit page number"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/80 hover:bg-[#10175b]/10 text-[10px] font-bold font-sans text-slate-500 hover:text-[#10175b] border border-slate-200/70 hover:border-[#10175b]/20 transition-all cursor-pointer"
      >
        <span>{pageNumber && pageNumber > 0 ? `p. ${pageNumber}` : 'Set page'}</span>
        <IconEdit size={11} className="opacity-70" />
      </button>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="inline-flex flex-wrap items-center gap-1.5"
    >
      <div className={`inline-flex items-center bg-white border rounded-lg px-2 py-0.5 shadow-xs ${error ? 'border-red-300 ring-2 ring-red-100' : 'border-[#10175b]/40 ring-2 ring-[#10175b]/10'}`}>
        <span className="text-[10px] font-bold text-slate-400 mr-1 select-none">p.</span>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          disabled={isSaving}
          onChange={(e) => {
            setValue(e.target.value.replace(/[^0-9]/g, ''));
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              handleCancel();
            }
          }}
          placeholder="#"
          className="w-14 sm:w-12 text-base sm:text-xs font-bold text-[#10175b] bg-transparent focus:outline-none text-center"
        />
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSaving}
        title="Save page number"
        className="w-6 h-6 inline-flex items-center justify-center rounded-md bg-[#10175b] text-white hover:bg-[#1a2066] transition-colors disabled:opacity-50 cursor-pointer"
      >
        {isSaving ? <IconLoader size={12} className="animate-spin" /> : <IconCheck size={12} strokeWidth={2.5} />}
      </button>

      <button
        type="button"
        onClick={handleCancel}
        disabled={isSaving}
        title="Cancel"
        className="w-6 h-6 inline-flex items-center justify-center rounded-md bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
      >
        <IconX size={12} strokeWidth={2.5} />
      </button>

      {error && (
        <span className="text-[10px] font-semibold text-red-600 ml-0.5">
          {error}
        </span>
      )}
    </div>
  );
}
