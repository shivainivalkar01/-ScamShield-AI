
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createWorker } from "tesseract.js";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Image as ImageIcon,
  Upload,
  ScanSearch,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  Link as LinkIcon,
  FileImage,
  Eye,
  BrainCircuit,
  Sparkles,
} from "lucide-react";

type GeminiAnalysis = {
  status: "completed" | "not_configured" | "error";
  model?: string;
  analysis?: string;
  message?: string;
};

type ScanResult = {
  score: number;
  risk: string;
  findings: string[];
  urls: string[];
  analysis_type?: string;
  gemini_analysis?: GeminiAnalysis;
};

export default function ImageScanner() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleImageUpload = (file?: File) => {
    if (!file) return;

    setError("");
    setResult(null);
    setExtractedText("");
    setProgress(0);

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      return;
    }

    setImage(file);
  };

  const analyzeImage = async () => {
    if (!image) return;

    setLoading(true);
    setError("");
    setResult(null);
    setExtractedText("");
    setProgress(0);
    setStatus("Initializing OCR engine...");

    let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

    try {
      // STEP 1: Initialize OCR
      worker = await createWorker("eng", 1, {
        logger: (message) => {
          if (message.status === "recognizing text") {
            setProgress(Math.round(message.progress * 100));
            setStatus("Extracting text from image...");
          }
        },
      });

      // STEP 2: Extract text from image
      const ocrResult = await worker.recognize(image);
      const text = ocrResult.data.text.trim();

      setExtractedText(text);

      // STEP 3: Check whether text was found
      if (!text) {
        setResult({
          score: 0,
          risk: "No Text Found",
          findings: [
            "No readable text was detected in this image.",
            "Try uploading a clearer image with visible text.",
          ],
          urls: [],
          analysis_type: "Tesseract.js OCR",
        });

        return;
      }

      // STEP 4: Send extracted text to Image Scanner API
      setProgress(100);
      setStatus("Analyzing image text with Python and Gemini AI...");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/scan/image`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            text: text,
          }),
        }
      );

      // STEP 5: Read backend response
      const scanData = await response.json();

      if (!response.ok) {
        throw new Error(
          scanData.detail ||
            scanData.message ||
            "Image Scanner backend analysis failed."
        );
      }

      if (scanData.status === "error") {
        throw new Error(
          scanData.message || "Unable to analyze image text."
        );
      }

      // STEP 6: Display Python and Gemini analysis
      setResult({
        score: scanData.score ?? 0,
        risk: scanData.risk ?? "Unknown",
        findings: scanData.findings ?? [],
        urls: scanData.urls ?? [],
        analysis_type:
          scanData.analysis_type ?? "Python-based image analysis",
        gemini_analysis: scanData.gemini_analysis ?? {
          status: "error",
          message: "Gemini AI analysis was not returned by the backend.",
        },
      });
    } catch (err) {
      console.error("Image Scanner Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to process this image. Please try again."
      );
    } finally {
      if (worker) {
        await worker.terminate();
      }

      setLoading(false);
      setStatus("");
    }
  };

  const clearImage = () => {
    setImage(null);
    setExtractedText("");
    setResult(null);
    setError("");
    setProgress(0);
    setStatus("");
  };

  const riskColor = () => {
    if (!result) return "text-blue-400";

    if (result.score >= 60) return "text-red-400";

    if (result.score >= 25) return "text-yellow-400";

    return "text-emerald-400";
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
              <ImageIcon size={24} />
            </div>

            <span className="text-sm font-medium tracking-wide text-blue-400">
              IMAGE SECURITY ANALYSIS
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Image Scanner
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            Upload suspicious screenshots, payment messages or promotional
            images. Extract text using OCR and identify potential scam indicators.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Upload Image</h2>

                <p className="mt-1 text-xs text-slate-500">
                  Select a screenshot or image for security analysis.
                </p>
              </div>

              <ScanSearch size={22} className="text-blue-400" />
            </div>

            {!preview ? (
              <label className="flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-[#0b1423] p-8 text-center transition hover:border-blue-500/60 hover:bg-blue-500/[0.03]">
                <div className="mb-5 rounded-2xl bg-blue-500/10 p-5 text-blue-400">
                  <Upload size={32} />
                </div>

                <h3 className="text-base font-semibold">
                  Upload suspicious image
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Click to browse your files
                </p>

                <p className="mt-4 text-xs text-slate-600">
                  JPG, JPEG, PNG, WEBP · Maximum 10 MB
                </p>

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageUpload(e.target.files?.[0])
                  }
                />
              </label>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#0b1423] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileImage
                      className="shrink-0 text-blue-400"
                      size={20}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-200">
                        {image?.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {((image?.size || 0) / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={clearImage}
                    disabled={loading}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                    aria-label="Remove image"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="flex max-h-[390px] items-center justify-center overflow-hidden rounded-xl bg-[#080e1b] p-3">
                  <img
                    src={preview}
                    alt="Uploaded image preview"
                    className="max-h-[360px] max-w-full rounded-lg object-contain"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertTriangle
                  size={17}
                  className="mt-0.5 shrink-0"
                />
                {error}
              </div>
            )}

            {image && (
              <div className="mt-5">
                <button
                  onClick={analyzeImage}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Processing Image...
                    </>
                  ) : (
                    <>
                      <ScanSearch size={18} />
                      Analyze Image
                    </>
                  )}
                </button>
              </div>
            )}

            {loading && (
              <div className="mt-5 rounded-xl border border-slate-800 bg-[#0b1423] p-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{status}</span>

                  <span className="font-semibold text-blue-400">
                    {progress}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </motion.section>

          <div className="space-y-6">

            <section className="rounded-2xl border border-slate-800 bg-[#101a2b] p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                  <ShieldCheck size={20} />
                </div>

                <h2 className="font-semibold">
                  Detection Capabilities
                </h2>
              </div>

              <div className="space-y-4">
                {[
                  "Text extraction using OCR",
                  "Phishing language detection",
                  "OTP and password requests",
                  "Suspicious payment messages",
                  "Prize and reward claims",
                  "Visible URL identification",
                  "Gemini AI text analysis",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle2
                      size={16}
                      className="shrink-0 text-emerald-400"
                    />

                    <span className="text-sm text-slate-400">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-6">
              <div className="mb-3 flex items-center gap-2 text-blue-400">
                <Eye size={19} />
                <h2 className="font-semibold">What to Look For</h2>
              </div>

              <p className="text-sm leading-7 text-slate-400">
                Be careful with screenshots asking for OTPs, banking details,
                urgent payments, account verification or unexpected rewards.
                Always verify such requests independently.
              </p>
            </section>

          </div>
        </div>

        {extractedText && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-7 rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <FileImage size={20} className="text-blue-400" />

              <h2 className="text-lg font-semibold">
                Extracted Image Text
              </h2>
            </div>

            <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-800 bg-[#0b1423] p-5 text-sm leading-7 text-slate-300">
              {extractedText}
            </div>
          </motion.section>
        )}

        {result && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-7 rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Image Analysis Results
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  OCR-based preliminary security assessment
                </p>
              </div>

              <ShieldAlert className="text-blue-400" size={24} />
            </div>

            <div className="grid gap-5 md:grid-cols-3">

              <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-5">
                <p className="text-xs text-slate-500">Risk Score</p>

                <div className={`mt-3 text-4xl font-bold ${riskColor()}`}>
                  {result.score}
                  <span className="ml-1 text-base text-slate-500">
                    /100
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-5">
                <p className="text-xs text-slate-500">
                  Risk Classification
                </p>

                <div className={`mt-4 flex items-center gap-2 text-xl font-semibold ${riskColor()}`}>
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
                <p className="text-xs text-slate-500">
                  URLs Detected
                </p>

                <div className="mt-3 flex items-center gap-2 text-3xl font-bold text-white">
                  <LinkIcon size={22} className="text-blue-400" />
                  {result.urls.length}
                </div>
              </div>

            </div>

            <div className="mt-6">
              <h3 className="mb-4 font-semibold">
                Detected Indicators
              </h3>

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
                <h3 className="mb-3 font-semibold">
                  Extracted URLs
                </h3>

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
                    AI-powered image text security insights
                  </p>
                </div>

                <div className="ml-auto">
                  <Sparkles size={19} className="text-purple-400" />
                </div>
              </div>

              {result.gemini_analysis?.status === "completed" &&
              result.gemini_analysis.analysis ? (
                <>
                  <div className="mb-4 flex flex-wrap items-center gap-2">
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
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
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
                    {result.gemini_analysis?.message ||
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
                {result.score >= 60
                  ? "Multiple suspicious indicators were detected. Do not follow payment instructions or share personal information. Verify the message through an official channel."
                  : result.score >= 25
                  ? "Some suspicious indicators were detected. Review the message carefully and independently verify the sender before taking action."
                  : result.risk === "No Text Found"
                  ? "Try a clearer image with readable text. This scan could not assess the image content."
                  : "No major suspicious text patterns were detected. This does not guarantee that the image or its contents are safe."}
              </p>
            </div>

            {result.analysis_type && (
              <p className="mt-4 text-xs text-slate-500">
                Analysis Engine: {result.analysis_type}
              </p>
            )}

          </motion.section>
        )}

        <p className="mt-6 text-center text-xs leading-6 text-slate-600">
          ScamShield AI uses Tesseract.js OCR, Python-based heuristic analysis
          and Gemini AI insights. It does not visually classify images, decode
          QR codes or guarantee that URLs are safe. AI results may contain inaccuracies.
        </p>

      </div>
    </main>
  );
}
