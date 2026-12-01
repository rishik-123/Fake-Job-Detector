import {
  AlertTriangle,
  ShieldCheck,
  Info,
  XCircle,
  Gauge,
  Flag,
} from "lucide-react";

function getStatusConfig(prediction, hasError) {
  if (hasError) {
    return {
      key: "error",
      title: "API Error",
      badgeText: "Request Failed",
      border: "border-rose-500/40",
      bg: "bg-rose-950/25",
      badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
      bar: "bg-rose-500",
      Icon: XCircle,
      iconColor: "text-rose-400",
    };
  }

  const normalized = (prediction || "").toLowerCase();

  if (normalized === "potentially suspicious") {
    return {
      key: "suspicious",
      title: prediction,
      badgeText: "High Caution Advised",
      border: "border-amber-500/40",
      bg: "bg-amber-950/20",
      badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      bar: "bg-gradient-to-r from-amber-500 to-rose-500",
      Icon: AlertTriangle,
      iconColor: "text-amber-400",
    };
  }

  if (normalized === "insufficient information") {
    return {
      key: "insufficient",
      title: "Insufficient Information",
      badgeText: "More Context Needed",
      border: "border-blue-500/40",
      bg: "bg-blue-950/20",
      badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
      bar: "bg-blue-500",
      Icon: Info,
      iconColor: "text-blue-400",
    };
  }

  return {
    key: "clear",
    title: prediction || "No Strong Scam Signals Detected",
    badgeText: "Low Automated Risk",
    border: "border-teal-500/40",
    bg: "bg-teal-950/20",
    badge: "bg-teal-500/15 text-teal-300 border-teal-500/30",
    bar: "bg-gradient-to-r from-teal-500 to-emerald-400",
    Icon: ShieldCheck,
    iconColor: "text-teal-400",
  };
}

export default function ResultsDashboard({ result, error }) {
  if (!result && !error) {
    return null;
  }

  const config = getStatusConfig(result?.prediction, Boolean(error));
  const StatusIcon = config.Icon;

  if (error) {
    return (
      <section
        aria-labelledby="results-heading"
        className={`rounded-2xl border ${config.border} ${config.bg} p-5 shadow-xl shadow-black/25 sm:p-7`}
      >
        <div className="flex items-start gap-3.5">
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5">
            <StatusIcon className={`h-6 w-6 ${config.iconColor}`} aria-hidden="true" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="results-heading" className="text-lg font-semibold text-white">
                {config.title}
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.badge}`}
              >
                {config.badgeText}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-rose-200/90">{error}</p>
            <p className="mt-2 text-xs text-slate-400">
              Ensure the FastAPI server is running on{" "}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 text-slate-300">
                http://127.0.0.1:8000
              </code>{" "}
              and try again.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const hasProbability =
    result.risk_probability !== null && result.risk_probability !== undefined;
  const clampedProbability = hasProbability
    ? Math.max(0, Math.min(100, result.risk_probability))
    : 0;

  const totalMatchedPhrases = result.red_flags.reduce(
    (sum, item) => sum + (item.matched_phrases?.length || 0),
    0
  );

  return (
    <section
      aria-labelledby="results-heading"
      className={`rounded-2xl border ${config.border} ${config.bg} p-5 shadow-xl shadow-black/25 sm:p-7`}
    >
      {/* Top status header */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="rounded-xl border border-slate-700/70 bg-slate-900/80 p-2.5">
            <StatusIcon className={`h-6 w-6 ${config.iconColor}`} aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="results-heading" className="text-lg font-semibold text-white">
                {config.title}
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.badge}`}
              >
                {config.badgeText}
              </span>
            </div>
            {result.warning && (
              <p className="mt-1.5 text-sm text-blue-200/90">{result.warning}</p>
            )}
          </div>
        </div>

        {/* Metrics summary */}
        <div className="flex flex-wrap items-center gap-4 sm:justify-end">
          <div className="rounded-xl border border-slate-800 bg-[#090e1a]/80 px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Gauge className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              <span>Risk Probability</span>
            </div>
            <div className="mt-0.5 text-xl font-bold text-white">
              {hasProbability ? `${result.risk_probability}%` : "N/A"}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090e1a]/80 px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Flag className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
              <span>Warning Signs</span>
            </div>
            <div className="mt-0.5 text-xl font-bold text-white">
              {result.red_flags.length}
              <span className="ml-1.5 text-xs font-normal text-slate-400">
                ({totalMatchedPhrases} phrase{totalMatchedPhrases === 1 ? "" : "s"})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Probability bar */}
      {hasProbability && (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
            <span>Combined Risk Score (ML + Warning Signals)</span>
            <span className="font-medium text-slate-200">
              {result.risk_probability}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className={`h-full rounded-full transition-all duration-500 ${config.bar}`}
              style={{ width: `${clampedProbability}%` }}
            />
          </div>
        </div>
      )}

      {/* Matched phrases summary */}
      {result.red_flags.length > 0 && (
        <div className="mt-5 rounded-xl border border-slate-800/90 bg-[#090e1a]/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Matched Suspicious Phrases
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {result.red_flags.flatMap((flag) =>
              (flag.matched_phrases || []).map((phrase, idx) => (
                <span
                  key={`${flag.category}-${phrase}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200"
                >
                  &ldquo;{phrase}&rdquo;
                  <span className="text-[10px] text-amber-400/80">
                    ({flag.category})
                  </span>
                </span>
              ))
            )}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-xs leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
        <p>
          <span className="font-semibold text-slate-300">Disclaimer: </span>
          {result.disclaimer}
        </p>
      </div>
    </section>
  );
}
