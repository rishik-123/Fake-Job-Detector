import {
  KeyRound,
  BadgeCheck,
  CreditCard,
  Globe,
  Hourglass,
} from "lucide-react";

const SAFETY_TIPS = [
  {
    title: "Never share OTPs or banking passwords",
    description:
      "Genuine hiring teams never ask for one-time passwords, bank PINs, UPI PINs, or account credentials.",
    Icon: KeyRound,
  },
  {
    title: "Verify recruiters through official company channels",
    description:
      "Check the sender's email domain and confirm their identity via the company's official directory or LinkedIn.",
    Icon: BadgeCheck,
  },
  {
    title: "Be cautious about requests for payment",
    description:
      "Treat any demand for registration, training, laptop, or security fees as a major warning sign.",
    Icon: CreditCard,
  },
  {
    title: "Check the company's official careers page",
    description:
      "Confirm that the advertised role actually exists on the employer's verified website.",
    Icon: Globe,
  },
  {
    title: "Do not rush into accepting an offer",
    description:
      "Take time to review terms and conduct independent checks—scammers rely on artificial urgency.",
    Icon: Hourglass,
  },
];

export default function SafetyTips() {
  return (
    <section
      id="safety-tips"
      aria-labelledby="safety-tips-heading"
      className="scroll-mt-20 py-10"
    >
      <div className="mb-6">
        <h2 id="safety-tips-heading" className="text-xl font-semibold text-white">
          Job Seeker Safety Tips
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Essential precautions to protect yourself from employment fraud.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SAFETY_TIPS.map(({ title, description, Icon }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-800 bg-[#0f172a]/85 p-5 shadow-md shadow-black/20"
          >
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-teal-500/30 bg-teal-500/10">
              <Icon className="h-4 w-4 text-teal-400" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-white">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
