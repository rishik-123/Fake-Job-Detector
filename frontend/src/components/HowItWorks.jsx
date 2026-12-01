import { ClipboardPaste, Cpu, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Paste the job message",
    description:
      "Copy the recruitment text from WhatsApp, SMS, email, or a job portal and paste it into the analyser.",
    Icon: ClipboardPaste,
  },
  {
    step: "02",
    title: "AI analyses the text",
    description:
      "Our FastAPI ML pipeline scores scam risk and checks for common warning-sign phrases.",
    Icon: Cpu,
  },
  {
    step: "03",
    title: "Review result & precautions",
    description:
      "Inspect the probability score, matched phrases, and tailored safety checklist before responding.",
    Icon: ShieldCheck,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 py-10"
    >
      <div className="mb-6">
        <h2 id="how-it-works-heading" className="text-xl font-semibold text-white">
          How It Works
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Three simple steps to screen suspicious job communications.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ step, title, description, Icon }) => (
          <div
            key={step}
            className="rounded-2xl border border-slate-800 bg-[#0f172a]/85 p-5 shadow-md shadow-black/20"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10">
                <Icon className="h-5 w-5 text-blue-400" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold tracking-widest text-teal-400/80">
                STEP {step}
              </span>
            </div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
