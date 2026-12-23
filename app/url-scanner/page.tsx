
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Globe,
  Search,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Link2,
  LockKeyhole,
  Info,
  RotateCcw,
  ExternalLink,
  Activity,
  Database,
  BrainCircuit,
} from "lucide-react";

type Finding = {
  title: string;
  description: string;
  severity: "high" | "medium" | "info";
};

type VirusTotalResult = {
  status: "completed" | "processing" | "not_configured" | "error";
  malicious?: number;
  suspicious?: number;
  harmless?: number;
  undetected?: number;
  timeout?: number;
  total_engines?: number;
  message?: string;
  analysis_id?: string;
};

type GeminiAnalysis = {
  status: "completed" | "not_configured" | "error";
  model?: string;
  analysis?: string;
  message?: string;
};

type ScanResult = {
  scannedUrl: string;
  score: number;
  level: "High Risk" | "Medium Risk" | "Low Risk";
  findings: Finding[];
  analysisType: string;
  virustotal: VirusTotalResult;
  gemini_analysis?: GeminiAnalysis;
};

type BackendResponse = {
  url: string;
  risk_score: number;
  risk_level: "High" | "Medium" | "Low";
  findings: {
    type: string;
    message: string;
  }[];
  analysis_type: string;
  virustotal?: VirusTotalResult;
  gemini_analysis?: GeminiAnalysis;
};

export default function URLScanner() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);

  const analyzeURL = async () => {
    setError("");
    setResult(null);

    const input = url.trim();

    if (!input) {
      setError("Please enter a website URL.");
      return;
    }

    let parsedURL: URL;

    try {
      const normalizedURL = /^https?:\/\//i.test(input)
        ? input
        : `https://${input}`;

      parsedURL = new URL(normalizedURL);

      if (
        !["http:", "https:"].includes(parsedURL.protocol) ||
        !parsedURL.hostname ||
        !parsedURL.hostname.includes(".")
      ) {
        throw new Error("Invalid URL");
      }
    } catch {
      setError("Please enter a valid website URL, such as example.com.");
      return;
    }

    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      if (!apiUrl) {
        throw new Error("Backend API URL is not configured.");
      }

      const response = await fetch(`${apiUrl}/scan/url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          url: parsedURL.href,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail
            ? JSON.stringify(errorData.detail)
            : `Backend request failed (${response.status}).`
        );
      }

      const data: BackendResponse = await response.json();

      const mappedFindings: Finding[] = data.findings.map((finding) => ({
        title:
          finding.type === "danger"
            ? "Potential Security Concern"
            : finding.type === "warning"
            ? "Security Warning"
            : "Preliminary Check Result",
        description: finding.message,
        severity:
          finding.type === "danger"
            ? "high"
            : finding.type === "warning"
            ? "medium"
            : "info",
      }));

      const riskLevel =
        data.risk_level === "High"
          ? "High Risk"
          : data.risk_level === "Medium"
          ? "Medium Risk"
          : "Low Risk";

      setResult({
        scannedUrl: data.url,
        score: data.risk_score,
        level: riskLevel,
        findings: mappedFindings,
        analysisType: data.analysis_type,
        virustotal: data.virustotal ?? {
          status: "error",
          message: "VirusTotal results were not returned by the backend.",
        },
        gemini_analysis: data.gemini_analysis ?? {
          status: "error",
          message: "Gemini AI analysis was not returned by the backend.",
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the ScamShield AI backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setUrl("");
    setError("");
    setResult(null);
  };

  const riskColor =
    result?.level === "High Risk"
      ? "text-red-400"
      : result?.level === "Medium Risk"
      ? "text-amber-400"
      : "text-emerald-400";

  const riskBarColor =
    result?.level === "High Risk"
      ? "bg-red-500"
      : result?.level === "Medium Risk"
      ? "bg-amber-400"
      : "bg-emerald-400";

  const vt = result?.virustotal;
  const vtCompleted = vt?.status === "completed";

  const gemini = result?.gemini_analysis;
  const geminiCompleted =
    gemini?.status === "completed" && Boolean(gemini.analysis);

  return (
    <main className="min-h-screen bg-[#080e1b] text-white px-5 py-7 md:px-10">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition mb-10"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/20 flex items-center justify-center">
              <Globe className="text-blue-400" size={25} />
            </div>

            <div>
              <p className="text-blue-400 text-xs font-semibold tracking-[0.2em] uppercase">
                Security Module / 01
              </p>
              <h1 className="text-3xl md:text-4xl font-bold mt-1">
                URL Scanner
              </h1>
            </div>
          </div>

          <p className="text-slate-400 max-w-2xl leading-7 mb-10">
            Identify suspicious website patterns and examine potentially
            dangerous links using rule-based checks, external threat
            intelligence, and AI-powered analysis.
          </p>

          {/* Scanner Input */}

          <section className="rounded-2xl border border-slate-800 bg-[#101a2b] p-6 md:p-9 shadow-xl shadow-black/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Search size={18} className="text-blue-400" />
              </div>

              <h2 className="text-lg font-semibold">
                Analyze Website URL
              </h2>
            </div>

            <p className="text-sm text-slate-400 mb-6">
              Enter a website address to start a security analysis.
            </p>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 flex items-center gap-3 rounded-xl border border-slate-700 bg-[#080e1b] px-4 focus-within:border-blue-500 transition">
                <Link2 size={19} className="text-slate-500 shrink-0" />

                <input
                  type="text"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !loading) {
                      analyzeURL();
                    }
                  }}
                  placeholder="https://example.com"
                  aria-label="Website URL"
                  className="w-full bg-transparent py-4 text-sm outline-none text-white placeholder:text-slate-600"
                />
              </div>

              <button
                onClick={analyzeURL}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed px-7 py-4 font-semibold text-sm transition"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Scan URL
                  </>
                )}
              </button>
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-400 flex items-start gap-2 break-all">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-5 mt-6 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <LockKeyhole size={14} />
                Python Backend Analysis
              </span>

              <span className="flex items-center gap-2">
                <ShieldCheck size={14} />
                VirusTotal Threat Intelligence
              </span>

              <span className="flex items-center gap-2">
                <BrainCircuit size={14} />
                Gemini AI Analysis
              </span>
            </div>
          </section>

          {/* Loading */}

          {loading && (
            <div className="mt-8 rounded-2xl border border-slate-800 bg-[#101a2b] p-9 text-center">
              <Loader2
                className="animate-spin text-blue-400 mx-auto mb-4"
                size={34}
              />

              <h3 className="font-semibold">Analyzing URL</h3>

              <p className="text-sm text-slate-500 mt-2">
                Running security checks, retrieving VirusTotal results, and
                generating Gemini AI insights...
              </p>
            </div>
          )}

          {/* Results */}

          {result && !loading && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-8 rounded-2xl border border-slate-800 bg-[#101a2b] p-6 md:p-8"
            >
              {/* Header */}

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">
                    Security Analysis
                  </p>

                  <h2 className="text-2xl font-bold">Scan Results</h2>
                </div>

                <div className="flex items-center gap-3">
                  {result.level === "High Risk" ? (
                    <ShieldAlert className="text-red-400" size={36} />
                  ) : result.level === "Medium Risk" ? (
                    <AlertTriangle className="text-amber-400" size={36} />
                  ) : (
                    <ShieldCheck className="text-emerald-400" size={36} />
                  )}

                  <div>
                    <p className={`font-bold text-lg ${riskColor}`}>
                      {result.level}
                    </p>

                    <p className="text-xs text-slate-500">
                      Rule-based risk classification
                    </p>
                  </div>
                </div>
              </div>

              {/* Scanned URL */}

              <div className="rounded-xl bg-[#080e1b] border border-slate-800 p-4 mb-7">
                <p className="text-xs text-slate-500 mb-2">
                  SCANNED WEBSITE
                </p>

                <div className="flex items-center gap-2 min-w-0">
                  <Globe size={16} className="text-blue-400 shrink-0" />

                  <p className="text-sm text-slate-300 break-all">
                    {result.scannedUrl}
                  </p>

                  <ExternalLink
                    size={14}
                    className="text-slate-500 shrink-0"
                  />
                </div>
              </div>

              {/* Risk Score */}

              <div className="mb-8">
                <div className="flex justify-between items-center text-sm mb-3">
                  <span className="text-slate-400">
                    Indicative Risk Score
                  </span>

                  <span className="font-bold text-lg">
                    {result.score}
                    <span className="text-slate-500 text-sm"> / 100</span>
                  </span>
                </div>

                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.score}%` }}
                    transition={{ duration: 0.8 }}
                    className={`h-full rounded-full ${riskBarColor}`}
                  />
                </div>

                <div className="flex justify-between text-xs text-slate-600 mt-2">
                  <span>Lower risk</span>
                  <span>Higher risk</span>
                </div>
              </div>

              {/* Detection Findings */}

              <div className="mb-9">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Detection Findings</h3>

                  <span className="text-xs text-slate-500">
                    {result.findings.length} finding(s)
                  </span>
                </div>

                <div className="space-y-3">
                  {result.findings.map((finding, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-xl bg-[#080e1b] border border-slate-800 p-4"
                    >
                      {finding.severity === "high" ? (
                        <ShieldAlert
                          className="text-red-400 shrink-0 mt-0.5"
                          size={19}
                        />
                      ) : finding.severity === "medium" ? (
                        <AlertTriangle
                          className="text-amber-400 shrink-0 mt-0.5"
                          size={19}
                        />
                      ) : (
                        <CheckCircle2
                          className="text-emerald-400 shrink-0 mt-0.5"
                          size={19}
                        />
                      )}

                      <div>
                        <p className="text-sm font-semibold text-slate-200">
                          {finding.title}
                        </p>

                        <p className="text-sm text-slate-400 leading-6 mt-1">
                          {finding.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* VirusTotal Results */}

              <div className="border border-slate-700 rounded-2xl overflow-hidden mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0c1525] p-5 border-b border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Database className="text-blue-400" size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        VirusTotal Intelligence
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        External security engine analysis
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border w-fit ${
                      vtCompleted
                        ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10"
                        : vt?.status === "processing"
                        ? "text-amber-400 border-amber-500/20 bg-amber-500/10"
                        : "text-red-400 border-red-500/20 bg-red-500/10"
                    }`}
                  >
                    {vtCompleted
                      ? "Analysis Completed"
                      : vt?.status === "processing"
                      ? "Processing"
                      : vt?.status === "not_configured"
                      ? "Not Configured"
                      : "Unavailable"}
                  </span>
                </div>

                <div className="p-5 md:p-6">
                  {vtCompleted ? (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                        <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-4">
                          <ShieldAlert
                            className="text-red-400 mb-3"
                            size={20}
                          />
                          <p className="text-2xl font-bold text-red-400">
                            {vt?.malicious ?? 0}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Malicious
                          </p>
                        </div>

                        <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-4">
                          <AlertTriangle
                            className="text-amber-400 mb-3"
                            size={20}
                          />
                          <p className="text-2xl font-bold text-amber-400">
                            {vt?.suspicious ?? 0}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Suspicious
                          </p>
                        </div>

                        <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-4">
                          <ShieldCheck
                            className="text-emerald-400 mb-3"
                            size={20}
                          />
                          <p className="text-2xl font-bold text-emerald-400">
                            {vt?.harmless ?? 0}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Harmless
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-500/5 border border-slate-700 p-4">
                          <Activity
                            className="text-slate-400 mb-3"
                            size={20}
                          />
                          <p className="text-2xl font-bold text-slate-300">
                            {vt?.undetected ?? 0}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Undetected
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm mb-3">
                        <span className="text-slate-400">
                          Security Engine Coverage
                        </span>

                        <span className="font-semibold text-slate-200">
                          {vt?.total_engines ?? 0} engines
                        </span>
                      </div>

                      <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
                        {vt?.total_engines ? (
                          <>
                            <div
                              className="bg-red-500 h-full"
                              style={{
                                width: `${((vt.malicious ?? 0) / vt.total_engines) * 100}%`,
                              }}
                            />

                            <div
                              className="bg-amber-400 h-full"
                              style={{
                                width: `${((vt.suspicious ?? 0) / vt.total_engines) * 100}%`,
                              }}
                            />

                            <div
                              className="bg-emerald-400 h-full"
                              style={{
                                width: `${((vt.harmless ?? 0) / vt.total_engines) * 100}%`,
                              }}
                            />

                            <div
                              className="bg-slate-500 h-full"
                              style={{
                                width: `${((vt.undetected ?? 0) / vt.total_engines) * 100}%`,
                              }}
                            />
                          </>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs text-slate-500">
                        <span>Malicious: {vt?.malicious ?? 0}</span>
                        <span>Suspicious: {vt?.suspicious ?? 0}</span>
                        <span>Harmless: {vt?.harmless ?? 0}</span>
                        <span>Undetected: {vt?.undetected ?? 0}</span>
                      </div>

                      <p className="text-xs text-slate-500 mt-5 leading-6">
                        These values represent the classifications returned
                        by VirusTotal engines. Undetected does not mean safe,
                        and a harmless result is not a guarantee of safety.
                      </p>
                    </>
                  ) : (
                    <div className="rounded-xl bg-[#080e1b] p-5">
                      <p className="text-sm font-semibold text-slate-300">
                        {vt?.status === "processing"
                          ? "VirusTotal analysis is still processing."
                          : vt?.status === "not_configured"
                          ? "VirusTotal API key is not configured."
                          : "VirusTotal analysis is currently unavailable."}
                      </p>

                      <p className="text-sm text-slate-500 mt-2 break-words">
                        {vt?.message ??
                          "External threat intelligence results could not be retrieved."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Gemini AI Analysis */}

              <div className="border border-purple-500/20 rounded-2xl overflow-hidden mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-purple-500/5 p-5 border-b border-purple-500/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                      <BrainCircuit
                        className="text-purple-400"
                        size={21}
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-purple-300">
                        Gemini AI Analysis
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        AI-powered website security assessment
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border w-fit ${
                      geminiCompleted
                        ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10"
                        : "text-amber-400 border-amber-500/20 bg-amber-500/10"
                    }`}
                  >
                    {geminiCompleted
                      ? "Analysis Completed"
                      : gemini?.status === "not_configured"
                      ? "Not Configured"
                      : "Unavailable"}
                  </span>
                </div>

                <div className="p-5 md:p-6">
                  {geminiCompleted ? (
                    <>
                      <div className="flex items-center gap-2 mb-4">
                        <ShieldCheck
                          size={19}
                          className="text-purple-400"
                        />

                        <p className="text-sm font-semibold text-slate-200">
                          AI Security Insights
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#080e1b] border border-slate-800 p-5">
                        <p className="text-sm text-slate-300 leading-7 whitespace-pre-wrap break-words">
                          {gemini?.analysis}
                        </p>
                      </div>

                      {gemini?.model && (
                        <p className="text-xs text-slate-500 mt-4">
                          AI Model: {gemini.model}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="rounded-xl bg-[#080e1b] p-5">
                      <p className="text-sm font-semibold text-slate-300">
                        Gemini AI analysis is currently unavailable.
                      </p>

                      <p className="text-sm text-slate-500 mt-2 break-words">
                        {gemini?.message ??
                          "Unable to retrieve AI analysis."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Safety Recommendation */}

              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={17} className="text-blue-400" />

                  <p className="text-sm text-blue-300 font-semibold">
                    Safety Recommendation
                  </p>
                </div>

                <p className="text-sm text-slate-400 leading-6">
                  Avoid entering passwords, OTPs, payment details or personal
                  information on unfamiliar websites. Always review both
                  preliminary risk findings and external security reports.
                  Neither result guarantees that a website is safe.
                </p>
              </div>

              <div className="mt-5 text-xs text-slate-500 space-y-2">
                <p>Rule-based analysis: {result.analysisType}</p>

                {vt?.analysis_id && (
                  <p className="break-all">
                    VirusTotal Analysis ID: {vt.analysis_id}
                  </p>
                )}
              </div>

              <button
                onClick={resetScanner}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-700 hover:border-blue-500 hover:bg-blue-500/5 px-5 py-3 text-sm text-slate-300 transition"
              >
                <RotateCcw size={15} />
                Scan Another URL
              </button>
            </motion.section>
          )}

          {/* Disclaimer */}

          <div className="mt-7 flex items-start gap-3 text-xs text-slate-500 leading-6">
            <Info size={17} className="shrink-0 mt-0.5" />

            <p>
              ScamShield AI combines preliminary Python rule-based checks,
              VirusTotal external threat-intelligence reports, and Gemini AI
              insights. Results are indicative, may vary between security
              engines, and should not be treated as proof that a website is
              safe or malicious. AI analysis is advisory and may contain
              inaccuracies.
            </p>
          </div>

          <footer className="mt-12 border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-600">
            <span>ScamShield AI · Digital Protection Platform</span>
            <span>URL Security Module</span>
          </footer>
        </motion.div>
      </div>
    </main>
  );
}
