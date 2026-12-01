import { LockKeyhole } from "lucide-react";

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-800/60 bg-gradient-to-b from-[#0d1526] via-[#0a101f] to-[#090e1a] py-12 sm:py-16"
    >
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-300">
          <LockKeyhole className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
          <span>Automated Recruitment Message Screening</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-tight">
          Don&apos;t Let a Fake Job Offer Cost You.
        </h1>

        <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Analyse suspicious recruitment messages using AI-powered job scam detection.
        </p>
      </div>
    </section>
  );
}
