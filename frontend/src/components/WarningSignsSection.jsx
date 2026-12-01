import {
  CreditCard,
  TrendingUp,
  KeyRound,
  Clock,
  MessageSquareWarning,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const CATEGORY_META = {
  "upfront payment": {
    title: "Upfront Payment Requests",
    description:
      "Legitimate employers do not require candidates to pay registration, processing, or security fees to apply or secure an interview.",
    Icon: CreditCard,
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
  "unrealistic promises": {
    title: "Unrealistic Salary Promises",
    description:
      "Claims of guaranteed employment, instant high earnings, or offers that bypass standard interviews warrant careful verification.",
    Icon: TrendingUp,
    accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  "sensitive information requests": {
    title: "Requests for OTPs or Sensitive Information",
    description:
      "Recruiters never need one-time passwords (OTPs), banking passwords, card PINs, or UPI PINs for hiring or verification.",
    Icon: KeyRound,
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
  "pressure tactics": {
    title: "Pressure and Urgency Tactics",
    description:
      "Artificial deadlines and urgent action demands are often used to discourage candidates from verifying the offer independently.",
    Icon: Clock,
    accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  "unusual communication": {
    title: "Unusual Communication Channels",
    description:
      "Requests to interview or communicate over personal messaging apps or free webmail domains instead of official company channels should be verified separately.",
    Icon: MessageSquareWarning,
    accent: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
  financial_trap: {
    title: "Fake Check or Equipment Scam",
    description:
      "Offers to issue an instant e-check or stipend check to buy equipment from a 'certified vendor' are a common advance-fee fraud pattern.",
    Icon: CreditCard,
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
  generic_greeting: {
    title: "Generic Impersonation Signals",
    description:
      "Impersonal greetings or vague committee titles paired with other red flags can indicate mass-sent phishing templates.",
    Icon: AlertCircle,
    accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  spoofed_domain: {
    title: "Spoofed Domain or Insecure Link",
    description:
      "The message contains a lookalike brand domain, an unencrypted http:// link, a suspicious login/verify path, or a sender domain that does not match the claimed company.",
    Icon: AlertCircle,
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
  credential_phishing: {
    title: "Credential Phishing Attempt",
    description:
      "Claims that your account or offer is locked and asks you to verify login credentials are a strong indicator of credential theft.",
    Icon: KeyRound,
    accent: "text-rose-400 border-rose-500/30 bg-rose-500/10",
  },
};

export default function WarningSignsSection({ result }) {
  if (!result) {
    return null;
  }

  const redFlags = result.red_flags || [];

  return (
    <section
      aria-labelledby="warning-signs-heading"
      className="rounded-2xl border border-slate-800 bg-[#0f172a]/90 p-5 shadow-lg shadow-black/20 sm:p-7"
    >
      <div className="mb-4">
        <h2 id="warning-signs-heading" className="text-lg font-semibold text-white">
          Detected Warning Signs
        </h2>
        <p className="text-sm text-slate-400">
          Only warning-sign categories actually matched by the backend are shown below.
          An unusual phrase alone is not definitive proof of fraud.
        </p>
      </div>

      {redFlags.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#090e1a]/70 p-4 text-sm text-slate-300">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-teal-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-slate-200">
              No specific red-flag phrases were matched in this message.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Still verify the recruiter&apos;s identity and company domain independently before
              sharing personal documents or accepting an offer.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {redFlags.map((flag, index) => {
            const key = (flag.category || "").toLowerCase();
            const meta = CATEGORY_META[key] || {
              title: flag.category || "Detected Signal",
              description:
                "This pattern was flagged by the automated screening rules. Verify the details independently.",
              Icon: AlertCircle,
              accent: "text-amber-400 border-amber-500/30 bg-amber-500/10",
            };
            const Icon = meta.Icon;

            return (
              <article
                key={`${key}-${index}`}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090e1a]/80 p-4 transition-colors hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg border p-2 ${meta.accent}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold text-white">{meta.title}</h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                    {meta.description}
                  </p>
                </div>

                {Array.isArray(flag.matched_phrases) &&
                  flag.matched_phrases.length > 0 && (
                    <div className="mt-3 border-t border-slate-800/80 pt-3">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Matched in message:
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {flag.matched_phrases.map((phrase, pIdx) => (
                          <span
                            key={`${phrase}-${pIdx}`}
                            className="rounded-md border border-slate-700 bg-slate-800/90 px-2 py-0.5 text-xs text-slate-200"
                          >
                            {phrase}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
