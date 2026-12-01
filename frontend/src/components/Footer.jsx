import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-800/80 bg-[#070b14] py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-teal-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">
                JobShield AI – Fake Job Scam Detection System
              </p>
              <p className="text-xs text-slate-400">
                Built with React, Vite, Tailwind CSS, Axios, Python FastAPI &amp; scikit-learn
              </p>
            </div>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-slate-500">
            Disclaimer: This tool provides automated screening rather than
            guaranteed fraud detection. Always verify job offers through
            official company channels.
          </p>
        </div>
      </div>
    </footer>
  );
}
