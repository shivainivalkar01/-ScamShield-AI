
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  AlertTriangle,
  Search,
  Link as LinkIcon,
  User,
  Loader2,
  Trash2,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  BrainCircuit,
  Sparkles,
} from "lucide-react";

type GeminiAnalysis = {
  status: "completed" | "not_configured" | "error";
  model?: string;
  analysis?: string;
  message?: string;
};

type EmailResult = {
  score: number;
  risk: string;
  findings: string[];
  urls: string[];
  analysis_type: string;
  gemini_analysis: GeminiAnalysis;
};

export default function EmailAnalyzer() {
  const [sender, setSender] = useState("");
  const [subject, setSubject] = useState("");
  const [emailContent, setEmailContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EmailResult | null>(null);
  const [error, setError] = useState("");

  const analyzeEmail = async () => {
    if (!sender.trim() || !emailContent.trim()) {
      setError("Please enter sender email and email content.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/scan/email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            sender: sender.trim(),
            subject: subject.trim(),
            content: emailContent.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Email analysis failed."
        );
      }

      if (data.status === "error") {
        throw new Error(data.message || "Unable to analyze email.");
      }

      setResult({
        score: data.score,
        risk: data.risk,
        findings: data.findings || [],
        urls: data.urls || [],
        analysis_type: data.analysis_type || "Python-based email analysis",
        gemini_analysis: data.gemini_analysis ?? {
          status: "error",
          message: "Gemini AI analysis was not returned by the backend.",
        },
      });
    } catch (err) {
      console.error("Email Scanner Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setSender("");
    setSubject("");
    setEmailContent("");
    setResult(null);
    setError("");
  };

  const getRiskColor = () => {
    if (!result) return "text-blue-400";
    if (result.score >= 60) return "text-red-400";
    if (result.score >= 25) return "text-yellow-400";
    return "text-emerald-400";
  };

  const getRecommendation = () => {
    if (!result) return "";

    if (result.score >= 60) {
      return "This email contains multiple suspicious indicators. Do not click its links, download attachments or share personal information. Verify the sender through an official communication channel.";
    }

    if (result.score >= 25) {
      return "This email contains some suspicious indicators. Verify the sender independently and inspect links carefully before taking action.";
    }

    return "No major suspicious patterns were detected by these checks. This does not guarantee that the email is legitimate. Verify unexpected requests independently.";
  };

  return (
    <main className="min-h-screen bg-[#080e1b] text-white">
      <div className="mx-auto max-w-[1250px] px-6 py-8">

        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-9"
        >
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-400">
              <Mail size={24} />
            </div>

            <span className="text-sm font-medium tracking-wide text-blue-400">
              EMAIL SECURITY ANALYSIS
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Email Analyzer
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            Analyze suspicious emails, identify phishing indicators, inspect
            sender details and detect potentially harmful links.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Email Details</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the email information for analysis.
                </p>
              </div>

              <Mail className="text-blue-400" size={22} />
            </div>

            <div className="space-y-5">

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                  <User size={15} />
                  Sender Email Address
                </label>

                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="example@domain.com"
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1423] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email Subject
                  <span className="ml-2 text-xs text-slate-500">
                    (Optional)
                  </span>
                </label>

                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter email subject"
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1423] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email Content
                </label>

                <textarea
                  value={emailContent}
                  onChange={(e) => setEmailContent(e.target.value)}
                  placeholder="Paste the complete email content here..."
                  rows={9}
                  className="w-full resize-y rounded-xl border border-slate-700 bg-[#0b1423] px-4 py-4 text-sm leading-7 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                />

                <p className="mt-2 text-right text-xs text-slate-600">
                  {emailContent.length} characters
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                  <AlertTriangle
                    size={18}
                    className="mt-0.5 shrink-0 text-red-400"
                  />

                  <p className="text-sm leading-6 text-red-300">
                    {error}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">

                <button
                  onClick={analyzeEmail}
                  disabled={loading || !sender.trim() || !emailContent.trim()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Analyzing Email...
                    </>
                  ) : (
                    <>
                      <Search size={17} />
                      Analyze Email
                    </>
                  )}
                </button>

                <button
                  onClick={clearForm}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-5 py-3.5 text-sm font-medium text-slate-400 transition hover:border-slate-500 hover:text-white disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Clear
                </button>

              </div>
            </div>
          </motion.section>

          <div className="space-y-6">

            <section className="rounded-2xl border border-slate-800 bg-[#101a2b] p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                  <ShieldCheck size={20} />
                </div>

                <h2 className="font-semibold">Email Security Checks</h2>
              </div>

              <div className="space-y-4">
                {[
                  "Sender address format",
                  "Phishing language",
                  "Suspicious payment requests",
                  "Sensitive information requests",
                  "Potentially suspicious links",
                  "Urgency and pressure tactics",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle2
                      size={16}
                      className="shrink-0 text-emerald-400"
                    />

                    <span className="text-sm text-slate-400">{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-6">
              <div className="mb-3 flex items-center gap-2 text-blue-400">
                <ShieldAlert size={19} />
                <h2 className="font-semibold">Security Reminder</h2>
              </div>

              <p className="text-sm leading-7 text-slate-400">
                Never share your OTP, password, CVV or banking credentials
                through email. Avoid opening unexpected links or attachments.
              </p>
            </section>

          </div>
        </div>

        {result && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-7 rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Analysis Results</h2>

                <p className="mt-1 text-xs text-slate-500">
                  {result.analysis_type}
                </p>
              </div>

              <ShieldCheck className="text-blue-400" size={24} />
            </div>

            <div className="grid gap-5 md:grid-cols-3">

              <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-5">
                <p className="text-xs text-slate-500">Risk Score</p>

                <div className={`mt-3 text-4xl font-bold ${getRiskColor()}`}>
                  {result.score}
                  <span className="ml-1 text-base text-slate-500">
                    /95
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      result.score >= 60
                        ? "bg-red-500"
                        : result.score >= 25
                        ? "bg-yellow-500"
                        : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${Math.min(result.score, 95) / 95 * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-5">
                <p className="text-xs text-slate-500">
                  Risk Classification
                </p>

                <div className={`mt-4 flex items-center gap-2 text-xl font-semibold ${getRiskColor()}`}>
                  {result.score >= 60 ? (
                    <XCircle size={22} />
                  ) : result.score >= 25 ? (
                    <AlertTriangle size={22} />
                  ) : (
                    <CheckCircle2 size={22} />
                  )}

                  {result.risk}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-5">
                <p className="text-xs text-slate-500">Links Detected</p>

                <div className="mt-3 flex items-center gap-2 text-3xl font-bold text-white">
                  <LinkIcon size={22} className="text-blue-400" />
                  {result.urls.length}
                </div>
              </div>

            </div>

            <div className="mt-6">
              <h3 className="mb-4 font-semibold">Detected Indicators</h3>

              <div className="space-y-3">
                {result.findings.length > 0 ? (
                  result.findings.map((finding, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0b1423] p-4"
                    >
                      <AlertTriangle
                        size={17}
                        className="mt-0.5 shrink-0 text-yellow-400"
                      />

                      <p className="text-sm leading-6 text-slate-300">
                        {finding}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl bg-[#0b1423] p-4 text-sm text-slate-400">
                    No suspicious indicators were detected by the current checks.
                  </p>
                )}
              </div>
            </div>

            {result.urls.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 font-semibold">Extracted Links</h3>

                {result.urls.map((url, index) => (
                  <p
                    key={index}
                    className="mb-2 break-all rounded-lg bg-[#0b1423] p-3 text-sm text-blue-400"
                  >
                    {url}
                  </p>
                ))}
              </div>
            )}

            {/* Gemini AI Analysis */}

            <div className="mt-6 rounded-xl border border-purple-500/20 bg-purple-500/[0.05] p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
                  <BrainCircuit size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-white">
                    Gemini AI Analysis
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    AI-powered email security insights
                  </p>
                </div>

                <div className="ml-auto">
                  <Sparkles size={19} className="text-purple-400" />
                </div>
              </div>

              {result.gemini_analysis.status === "completed" &&
              result.gemini_analysis.analysis ? (
                <>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                      Analysis Completed
                    </span>

                    {result.gemini_analysis.model && (
                      <span className="text-xs text-slate-500">
                        Model: {result.gemini_analysis.model}
                      </span>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0b1423] p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                      {result.gemini_analysis.analysis}
                    </p>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-slate-800 bg-[#0b1423] p-4">
                  <p className="text-sm font-medium text-yellow-400">
                    Gemini AI Analysis Unavailable
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {result.gemini_analysis.message ||
                      "AI analysis could not be completed. Please try again later."}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-slate-800 bg-[#0b1423] p-5">
              <h3 className="mb-2 font-semibold">
                Security Recommendation
              </h3>

              <p className="text-sm leading-7 text-slate-400">
                {getRecommendation()}
              </p>
            </div>

          </motion.section>
        )}

        <p className="mt-6 text-center text-xs leading-6 text-slate-600">
          ScamShield AI uses Python-based heuristic analysis and Gemini AI
          insights. It does not verify sender identity or guarantee that a
          link is safe. AI results may contain inaccuracies.
        </p>

      </div>
    </main>
  );
}
