import { useState, useRef } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import MessageAnalyzer from "./components/MessageAnalyzer";
import ResultsDashboard from "./components/ResultsDashboard";
import WarningSignsSection from "./components/WarningSignsSection";
import SafetyRecommendations from "./components/SafetyRecommendations";
import HowItWorks from "./components/HowItWorks";
import SafetyTips from "./components/SafetyTips";
import AboutSection from "./components/AboutSection";
import Footer from "./components/Footer";
import { analyzeJobMessage } from "./services/api";

export default function App() {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inFlightRef = useRef(false);

  const handleAnalyze = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const data = await analyzeJobMessage(message);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message || "Unable to analyse the message right now.");
    } finally {
      setIsLoading(false);
      inFlightRef.current = false;
    }
  };

  const handleClear = () => {
    if (isLoading) return;
    setMessage("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090e1a] text-slate-100">
      <Navbar />
      <HeroSection />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <div className="space-y-6">
          <MessageAnalyzer
            message={message}
            onMessageChange={setMessage}
            onAnalyze={handleAnalyze}
            onClear={handleClear}
            isLoading={isLoading}
          />

          <ResultsDashboard result={result} error={error} />

          {result && (
            <>
              <WarningSignsSection result={result} />
              <SafetyRecommendations suggestions={result.suggestions} />
            </>
          )}
        </div>

        <div className="mt-8 divide-y divide-slate-800/70">
          <HowItWorks />
          <SafetyTips />
          <AboutSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}
