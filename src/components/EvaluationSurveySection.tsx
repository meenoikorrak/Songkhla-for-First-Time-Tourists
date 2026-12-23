import { useEffect, useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Download, ExternalLink, RotateCcw, Send } from 'lucide-react';
import {
  ProjectSettings,
  SURVEY_QUESTIONS,
  isValidGoogleFormUrl,
} from '../data/songkhlaData';

export interface SurveyResponse {
  id: string;
  role: string;
  ratings: Record<string, number>;
  comment: string;
  submittedAt: string;
}

const RESPONSES_KEY = 'songkhla_survey_responses_v1';

const ROLES = [
  { id: 'student', labelEn: 'Student' },
  { id: 'tourist', labelEn: 'Tourist' },
  { id: 'teacher', labelEn: 'Teacher' },
  { id: 'public', labelEn: 'General Public' },
];

const SCALE_LABELS: Record<number, string> = {
  1: 'Very Low',
  2: 'Low',
  3: 'Moderate',
  4: 'High',
  5: 'Very High',
};

function interpretMean(mean: number): string {
  if (mean >= 4.5) return 'Excellent';
  if (mean >= 3.5) return 'Good';
  if (mean >= 2.5) return 'Moderate';
  if (mean >= 1.5) return 'Fair';
  return 'Needs Improvement';
}

interface EvaluationSurveySectionProps {
  settings: ProjectSettings;
}

export function EvaluationSurveySection({ settings }: EvaluationSurveySectionProps) {
  const [responses, setResponses] = useState<SurveyResponse[]>(() => {
    try {
      const raw = localStorage.getItem(RESPONSES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [role, setRole] = useState<string>('student');
  const [ratings, setRatings] = useState<Record<string, number>>({
    content: 5,
    bilingual: 5,
    design: 5,
    mapQr: 5,
    overall: 5,
  });
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(RESPONSES_KEY, JSON.stringify(responses));
    } catch {
      // Ignore storage write errors
    }
  }, [responses]);

  const hasRealGoogleForm = isValidGoogleFormUrl(settings.googleFormUrl);

  const stats = useMemo(() => {
    const n = responses.length;
    if (n === 0) return null;

    const perQuestion = SURVEY_QUESTIONS.map((q) => {
      const vals = responses.map((r) => r.ratings[q.id] || 0).filter((v) => v > 0);
      const mean = vals.reduce((s, v) => s + v, 0) / (vals.length || 1);
      const variance =
        vals.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (vals.length > 1 ? vals.length - 1 : 1);
      const sd = vals.length > 1 ? Math.sqrt(variance) : 0;
      return { ...q, mean, sd };
    });

    const overallMean = perQuestion.reduce((s, q) => s + q.mean, 0) / perQuestion.length;
    return { n, perQuestion, overallMean };
  }, [responses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: SurveyResponse = {
      id: `${Date.now()}`,
      role,
      ratings: { ...ratings },
      comment: comment.trim(),
      submittedAt: new Date().toLocaleString('en-US'),
    };
    setResponses((prev) => [entry, ...prev]);
    setComment('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3500);
  };

  const handleExportCsv = () => {
    if (responses.length === 0) return;
    const headers = [
      'Timestamp',
      'Role',
      ...SURVEY_QUESTIONS.map((q) => q.id),
      'Comment',
    ];
    const rows = responses.map((r) => [
      `"${r.submittedAt}"`,
      `"${r.role}"`,
      ...SURVEY_QUESTIONS.map((q) => r.ratings[q.id] || ''),
      `"${(r.comment || '').replace(/"/g, '""')}"`,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'songkhla-evaluation-results.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    if (responses.length === 0) return;
    setResponses([]);
  };

  return (
    <div id="evaluation" className="mt-14 pt-12 border-t border-[#d9c5a6] scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#9c3d28] mb-1.5">
            Evaluation &amp; Statistics
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b2118]">
            Visitor Satisfaction Survey
          </h3>
          <p className="text-sm text-[#665340] mt-1.5">
            Share your feedback below. Results update live with mean (x̄), standard deviation (S.D.), and CSV export.
          </p>
        </div>

        {hasRealGoogleForm && (
          <a
            href={settings.googleFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Open External Google Form</span>
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[#fffdf8] border border-[#d9c5a6] rounded-xl p-6 sm:p-8 space-y-6"
        >
          {/* Role */}
          <div>
            <p className="text-sm font-semibold text-[#2b2118] mb-2.5">Respondent Role</p>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    role === item.id
                      ? 'bg-[#145a52] text-white border-[#145a52]'
                      : 'bg-[#fcf7ee] text-[#2b2118] border-[#d9c5a6] hover:border-[#145a52]'
                  }`}
                >
                  {item.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Likert Ratings */}
          <div className="divide-y divide-[#eadbc3]">
            {SURVEY_QUESTIONS.map((q) => (
              <div key={q.id} className="py-4 first:pt-2">
                <p className="text-sm font-medium text-[#2b2118] mb-2.5">{q.labelEn}</p>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((score) => {
                    const active = ratings[q.id] === score;
                    return (
                      <button
                        key={score}
                        type="button"
                        onClick={() => setRatings((prev) => ({ ...prev, [q.id]: score }))}
                        className={`py-2 px-1 rounded-md border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#9c3d28] text-white border-[#9c3d28]'
                            : 'bg-[#fcf7ee] text-[#2b2118] border-[#d9c5a6] hover:border-[#9c3d28]'
                        }`}
                      >
                        <span className="block text-sm font-semibold tabular-nums">{score}</span>
                        <span className="block text-[10px] leading-tight mt-0.5 opacity-85 truncate">
                          {SCALE_LABELS[score]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Comment */}
          <label className="block">
            <span className="text-sm font-medium text-[#2b2118]">
              Additional Feedback <span className="font-normal text-[#665340]">(optional)</span>
            </span>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts or suggestions to improve this travel guide..."
              className="mt-2 w-full px-3.5 py-2.5 text-sm bg-[#fcf7ee] border border-[#d9c5a6] rounded-md focus:outline-none focus:border-[#145a52]"
            />
          </label>

          {submitted && (
            <div className="flex items-center gap-2 text-sm text-[#145a52] bg-[#e2efec] px-4 py-3 rounded-md">
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>Thank you for your feedback! Your response has been saved.</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" strokeWidth={1.8} />
            <span>Submit Survey</span>
          </button>
        </form>

        {/* Live Statistical Summary Card */}
        <div className="lg:col-span-5 bg-[#f3e8d6] border border-[#d9c5a6] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#d9c5a6]">
            <div>
              <p className="text-xs font-semibold text-[#9c3d28] mb-1">Statistical Summary</p>
              <h4 className="font-display text-xl font-semibold text-[#2b2118]">
                Live Survey Results
              </h4>
            </div>
            <BarChart3 className="w-5 h-5 text-[#145a52] shrink-0" strokeWidth={1.8} />
          </div>

          {!stats ? (
            <div className="py-10 text-center text-sm text-[#665340] space-y-2">
              <p className="font-medium text-[#2b2118]">No responses yet</p>
              <p className="text-xs leading-relaxed max-w-xs mx-auto">
                Submit the survey on the left to view live mean (x̄) and standard deviation (S.D.) scores.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 bg-[#fffdf8] border border-[#d9c5a6] rounded-lg p-4">
                <div>
                  <p className="text-xs text-[#665340]">Respondents (n)</p>
                  <p className="font-display text-3xl font-semibold text-[#2b2118] tabular-nums">
                    {stats.n}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#665340]">Overall Mean (x̄)</p>
                  <p className="font-display text-3xl font-semibold text-[#145a52] tabular-nums">
                    {stats.overallMean.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-[#9c3d28] mt-0.5">
                    {interpretMean(stats.overallMean)}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {stats.perQuestion.map((q) => (
                  <div key={q.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                      <span className="text-[#2b2118] font-medium truncate">{q.labelEn}</span>
                      <span className="font-mono text-[#665340] whitespace-nowrap shrink-0 tabular-nums">
                        x̄={q.mean.toFixed(2)} · SD={q.sd.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#e3d4bc] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#145a52] rounded-full transition-all duration-300"
                        style={{ width: `${(q.mean / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {responses.some((r) => r.comment) && (
                <div className="pt-3 border-t border-[#d9c5a6]">
                  <p className="text-xs font-semibold text-[#2b2118] mb-2">Recent Comments</p>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto">
                    {responses
                      .filter((r) => r.comment)
                      .slice(0, 4)
                      .map((r) => (
                        <p key={r.id} className="text-xs text-[#665340] bg-[#fffdf8] px-3 py-2 rounded border border-[#eadbc3]">
                          “{r.comment}”
                        </p>
                      ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#d9c5a6]">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Download CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetData}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#665340] hover:text-[#9c3d28] bg-[#fffdf8] border border-[#d9c5a6] rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
