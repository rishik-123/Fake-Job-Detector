import { Shield, Scale } from "lucide-react";

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 py-10"
    >
      <div className="rounded-2xl border border-slate-800 bg-[#0f172a]/85 p-6 shadow-md shadow-black/20 sm:p-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>About JobShield AI</span>
            </div>
            <h2 id="about-heading" className="text-xl font-semibold text-white">
              Automated Screening, Not Definitive Proof
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              JobShield AI combines a supervised text classification model
              (TF-IDF + Logistic Regression) with transparent phrase-level
              warning-sign checks to help job seekers evaluate suspicious
              messages received on WhatsApp, SMS, email, or social platforms.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090e1a]/80 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal-400">
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>Important Limitations</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Automated risk probabilities and matched phrases are screening
              indicators only. A low score does not guarantee an offer is
              legitimate, and a flagged message is not legal proof of fraud.
              Always verify the employer through official websites and trusted
              channels before sharing personal details or making any decisions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
