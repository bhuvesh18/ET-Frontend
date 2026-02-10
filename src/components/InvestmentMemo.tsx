import React, { useMemo, memo } from 'react';
import { FileText, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

interface InvestmentMemoProps {
  reportContent: string;
  drugName?: string;
  /** Therapeutic indication (e.g. "Paracetamol overdose") — shown as subtitle when present */
  indication?: string | null;
  grading?: {
    overall_score?: number;
  };
  /** Report date for header (e.g. "10/02/2026"). Defaults to current date. */
  reportDate?: string | null;
}

// Moved outside to avoid recreation on every render
const getIconForSection = (text: string) => {
  const lower = text.toLowerCase();
  if (lower.includes('risk') || lower.includes('technical')) return <AlertTriangle className="text-amber-600" size={20} />;
  if (lower.includes('financial') || lower.includes('commercial')) return <TrendingUp className="text-emerald-600" size={20} />;
  if (lower.includes('market') && lower.includes('demand')) return <TrendingUp className="text-cyan-600" size={20} />;
  if (lower.includes('thesis') || lower.includes('executive') || lower.includes('subject')) return <FileText className="text-cyan-600" size={20} />;
  if (lower.includes('strategic') || lower.includes('recommendation')) return <CheckCircle className="text-emerald-600" size={20} />;
  return <CheckCircle className="text-slate-400" size={20} />;
};

const getScoreColor = (score: number) => {
  if (score >= 0.8) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (score >= 0.6) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-red-100 text-red-800 border-red-200';
}

/** Split on **SECTION NAME:** or 1. / ### / SECTION: style headers */
const SECTION_REGEX = /(?=^\s*(?:\d\.\s+|###\s+|\*\*[^*]+\*\*:\s*|SECTION:\s*))/gm;

/** Strip markdown **bold** from text */
function stripMarkdownBold(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*\*/g, '').trim();
}

/** Remove Recommendation date line (e.g. "Recommendation date: February 11, 2026") */
function removeRecommendationDate(text: string): string {
  return text.replace(/\n?\s*Recommendation\s+date\s*:\s*[^\n]+/gi, '').trim();
}

/** Normalize report body: join line breaks, strip stray **, remove recommendation date, fix $/number breaks */
function normalizeReportBody(text: string): string {
  return removeRecommendationDate(stripMarkdownBold(
    text
      .replace(/\$\s*\n\s*/g, '$')
      .replace(/(\d)\s*\n\s*(%|bar|years?|B|M)\b/gi, '$1$2')
  ));
}

export const InvestmentMemo = memo<InvestmentMemoProps>(function InvestmentMemo({
  reportContent,
  drugName,
  indication,
  grading,
  reportDate: reportDateProp,
}) {
  const content = typeof reportContent === 'string' ? reportContent : '';
  const sections = useMemo(() => {
    const parts = content.split(SECTION_REGEX).filter((s) => s.trim().length > 0);
    const filtered = parts.filter((section) => {
      const firstLine = (section.trim().split('\n')[0] ?? '').trim();
      const title = firstLine.replace(/^\s*\*\*|\*\*:\s*$/g, '').replace(/[*#]/g, '').trim().toLowerCase();
      if (title.includes('recommendation date')) return false;
      return true;
    });
    return filtered;
  }, [content]);
  const reportDate = useMemo(
    () => reportDateProp ?? new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    [reportDateProp]
  );
  const displayTitle = drugName && drugName.trim() ? drugName.trim() : 'Pharmaceutical Asset';
  const displaySubtitle = indication && indication.trim() && indication.trim() !== displayTitle
    ? indication.trim()
    : null;

  return (
    <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden w-full my-6 md:my-8 font-serif">
      {/* Header acting as a "Letterhead" */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-20 sm:p-32 bg-cyan-500 rounded-full mix-blend-overlay opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div className="min-w-0">
            <div className="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-cyan-200 uppercase mb-1 sm:mb-2">Confidential Investment Memorandum</div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-sans tracking-tight mb-0.5 truncate">{displayTitle}</h1>
            {displaySubtitle && (
              <p className="text-slate-300 text-sm sm:text-base font-medium mb-1 truncate">{displaySubtitle}</p>
            )}
            <p className="text-slate-400 text-xs sm:text-sm">
              Automated Due Diligence Report • {reportDate}
            </p>
          </div>

          {grading?.overall_score !== undefined && (
            <div className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg border shrink-0 ${getScoreColor(grading.overall_score)}`}>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-1">Feasibility</span>
              <span className="text-2xl sm:text-3xl font-black font-sans">{(grading.overall_score * 100).toFixed(0)}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Toolbar: section labels only (export buttons removed) */}
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50">
        <div className="flex flex-wrap gap-3 sm:gap-4 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block mr-1"></span>Financials</span>
          <span><span className="w-2 h-2 rounded-full bg-amber-500 inline-block mr-1"></span>Risk Analysis</span>
          <span><span className="w-2 h-2 rounded-full bg-cyan-500 inline-block mr-1"></span>Market Fit</span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 sm:p-6 md:p-10 space-y-8 md:space-y-10 bg-white">
        {sections.length > 0 ? (
          sections.map((section, idx) => {
            const lines = section.trim().split('\n');
            const rawTitle = lines[0] ?? '';
            const body = lines.slice(1).join('\n');
            const title = stripMarkdownBold(rawTitle).replace(/[*#]/g, '').trim() || 'Section';

            return (
              <section key={idx} className="relative pl-5 sm:pl-8 border-l-2 border-slate-100 hover:border-cyan-500 transition-colors">
                <div className="absolute -left-[11px] top-0 bg-white p-1">
                  {getIconForSection(rawTitle)}
                </div>
                <h3 className="text-base sm:text-lg font-bold font-sans text-slate-900 mb-3 uppercase tracking-wide">{title}</h3>
                <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-line break-words">
                  {normalizeReportBody(body)}
                </div>
              </section>
            );
          })
        ) : (
          <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap break-words">
            {normalizeReportBody(content)}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-slate-50 p-4 sm:p-6 text-center border-t border-slate-200 space-y-1">
        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Generated by PharmAI • Strategic Intelligence Engine</p>
      </div>
    </div>
  );
});
