import { Search, Trash2, Sparkles, Loader2 } from "lucide-react";
import { SAMPLE_MESSAGES } from "../data/sampleMessages";

const MAX_CHARS = 10000;
const MIN_CHARS = 10;

export default function MessageAnalyzer({
  message,
  onMessageChange,
  onAnalyze,
  onClear,
  isLoading,
}) {
  const charCount = message.length;
  const trimmedLength = message.trim().length;
  const canSubmit = !isLoading && trimmedLength >= MIN_CHARS && charCount <= MAX_CHARS;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (canSubmit) {
      onAnalyze();
    }
  };

  return (
    <section
      aria-labelledby="analyzer-heading"
      className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 shadow-xl shadow-black/30 sm:p-7"
    >
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="analyzer-heading" className="text-lg font-semibold text-white">
            Message Analysis
          </h2>
          <p className="text-sm text-slate-400">
            Paste a recruitment message to screen for scam risk and warning signs.
          </p>
        </div>

        <span className="text-xs font-medium text-slate-400">
          Minimum {MIN_CHARS} characters
        </span>
      </div>

      {/* Sample message quick-fill buttons */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
          <span>Try a sample message:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_MESSAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isLoading}
              onClick={() => onMessageChange(sample.text)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-teal-500/50 hover:bg-slate-800 hover:text-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="rounded bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-blue-300">
                {sample.channel}
              </span>
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="relative">
          <label htmlFor="job-message-input" className="sr-only">
            Job offer or recruitment message
          </label>
          <textarea
            id="job-message-input"
            rows={7}
            maxLength={MAX_CHARS}
            disabled={isLoading}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Paste a suspicious WhatsApp message, SMS, email, or job-offer text here for screening..."
            className="w-full resize-y rounded-xl border border-slate-700/90 bg-[#090e1a] p-4 text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-70"
          />

          {/* Scanning overlay while request is running */}
          {isLoading && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-xl border border-teal-500/40 bg-[#090e1a]/85 backdrop-blur-[2px]"
              role="status"
              aria-live="polite"
            >
              <div className="relative mb-3 h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-1/2 animate-scan rounded-full bg-gradient-to-r from-blue-500 via-teal-400 to-blue-500" />
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-teal-300">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Analysing message...</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Running ML risk classification and red-flag checks
              </p>
            </div>
          )}
        </div>

        {/* Footer controls & character counter */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span
              className={
                charCount >= MAX_CHARS
                  ? "font-medium text-amber-400"
                  : "text-slate-400"
              }
            >
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
            </span>
            {trimmedLength > 0 && trimmedLength < MIN_CHARS && (
              <span className="text-amber-400">
                Enter {MIN_CHARS - trimmedLength} more character
                {MIN_CHARS - trimmedLength === 1 ? "" : "s"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isLoading || charCount === 0}
              onClick={onClear}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear
            </button>

            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/50 transition-all hover:from-blue-500 hover:to-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400/50 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Analysing message...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Analyse Message
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
