import { useState, useEffect } from "react";
import { CheckSquare, Square, ShieldAlert } from "lucide-react";

export default function SafetyRecommendations({ suggestions }) {
  const [checked, setChecked] = useState({});

  useEffect(() => {
    setChecked({});
  }, [suggestions]);

  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    return null;
  }

  const toggleItem = (index) => {
    setChecked((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <section
      aria-labelledby="recommendations-heading"
      className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 shadow-lg shadow-black/20 sm:p-7"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <ShieldAlert className="h-5 w-5 text-teal-400" aria-hidden="true" />
        <div>
          <h2 id="recommendations-heading" className="text-lg font-semibold text-white">
            Personalised Safety Recommendations
          </h2>
          <p className="text-sm text-slate-400">
            Actionable steps returned by the screening engine based on your message.
          </p>
        </div>
      </div>

      <ul className="space-y-2.5">
        {suggestions.map((item, idx) => {
          const isDone = Boolean(checked[idx]);
          return (
            <li key={idx}>
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  isDone
                    ? "border-teal-500/30 bg-teal-950/20 text-slate-400"
                    : "border-slate-800 bg-[#090e1a]/75 text-slate-200 hover:border-slate-700"
                }`}
              >
                {isDone ? (
                  <CheckSquare
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Square
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`text-sm leading-relaxed ${
                    isDone ? "line-through decoration-slate-600" : ""
                  }`}
                >
                  {item}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
