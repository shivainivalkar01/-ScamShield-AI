
"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";

import {
  ArrowLeft,
  MessageSquareText,
  ScanSearch,
  AlertTriangle,
  CheckCircle2,
  Link2,
  LockKeyhole,
  RotateCcw,
  Info,
  Sparkles,
  ClipboardCheck,
  ShieldAlert,
  Loader2,
  XCircle,
  BrainCircuit,
  ShieldCheck,
} from "lucide-react";

type Finding = {
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
};

type GeminiAnalysis = {
  status: "completed" | "error" | "not_configured";
  model?: string;
  analysis?: string;
  message?: string;
};

type AnalysisResult = {
  score: number;
  risk: string;
  findings: Finding[];
  highCount: number;
  mediumCount: number;
  analysis_type: string;
  gemini_analysis?: GeminiAnalysis;
};

export default function MessageAnalyzer() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");

  const analyzeMessage = async () => {
    if (!message.trim()) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/scan/message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ message: message.trim() }),
        }
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetAnalysis = () => {
    setMessage("");
    setResult(null);
    setError("");
  };

  const riskColor =
    result?.score !== undefined && result.score >= 60
      ? "#ff7180"
      : result?.score !== undefined && result.score >= 25
      ? "#f5bb58"
      : "#45d6a1";

  const geminiText = result?.gemini_analysis?.analysis || "";

  const getGeminiSection = (heading: string) => {
    const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const headings = [
      "Risk Assessment",
      "Explanation",
      "Suspicious Indicators",
      "Safety Recommendations",
      "Important",
    ];

    const currentIndex = headings.indexOf(heading);
    const nextHeadings = headings.slice(currentIndex + 1);

    const pattern = new RegExp(
      `${escapedHeading}\\s*:\\s*([\\s\\S]*?)(?=\\n\\s*(?:${nextHeadings
        .map((item) =>
          item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        )
        .join("|")})\\s*:|$)`,
      "i"
    );

    return geminiText.match(pattern)?.[1]?.trim() || "";
  };

  const geminiSections = [
    {
      title: "Risk Assessment",
      icon: ShieldAlert,
      content: getGeminiSection("Risk Assessment"),
      color: "#f5bb58",
    },
    {
      title: "Explanation",
      icon: BrainCircuit,
      content: getGeminiSection("Explanation"),
      color: "#5798ff",
    },
    {
      title: "Suspicious Indicators",
      icon: AlertTriangle,
      content: getGeminiSection("Suspicious Indicators"),
      color: "#ff9a76",
    },
    {
      title: "Safety Recommendations",
      icon: ShieldCheck,
      content: getGeminiSection("Safety Recommendations"),
      color: "#45d6a1",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080e1b",
        color: "#e8eef8",
        padding: "30px 5%",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <main style={{ maxWidth: 1000, margin: "0 auto" }}>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            color: "#e8eef8",
            textDecoration: "none",
            fontSize: 14,
            marginBottom: 42,
          }}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* PAGE HEADING */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 48 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 15,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                minWidth: 54,
                background: "#102443",
                border: "1px solid #203b61",
                borderRadius: 16,
                display: "grid",
                placeItems: "center",
              }}
            >
              <MessageSquareText size={27} color="#5798ff" />
            </div>

            <div>
              <div
                style={{
                  color: "#5798ff",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 2.5,
                  marginBottom: 5,
                }}
              >
                SECURITY MODULE / 02
              </div>

              <h1
                style={{
                  fontSize: "clamp(30px, 4vw, 40px)",
                  margin: 0,
                  fontWeight: 700,
                  color: "#e8eef8",
                }}
              >
                Message Analyzer
              </h1>
            </div>
          </div>

          <p
            style={{
              color: "#899ab1",
              lineHeight: 1.8,
              fontSize: 16,
              maxWidth: 750,
              margin: 0,
            }}
          >
            Identify suspicious SMS, WhatsApp messages and potential
            phishing attempts before responding.
          </p>
        </motion.div>

        {/* MESSAGE INPUT */}

        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            background: "#101a2b",
            border: "1px solid #1e2d43",
            borderRadius: 15,
            padding: 25,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                background: "#192e4b",
                borderRadius: 10,
                display: "grid",
                placeItems: "center",
              }}
            >
              <MessageSquareText size={19} color="#5798ff" />
            </div>

            <div>
              <h2 style={{ fontSize: 16, margin: 0 }}>
                Analyze a suspicious message
              </h2>

              <p
                style={{
                  fontSize: 12,
                  color: "#8292a9",
                  margin: "5px 0 0",
                }}
              >
                Paste the complete SMS or message below
              </p>
            </div>
          </div>

          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="Paste a suspicious SMS, WhatsApp message or text here..."
            rows={7}
            style={{
              width: "100%",
              resize: "vertical",
              background: "#0b1423",
              border: "1px solid #293950",
              borderRadius: 10,
              padding: 16,
              color: "#e8eef8",
              fontSize: 14,
              lineHeight: 1.7,
              outline: "none",
              boxSizing: "border-box",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 15,
            }}
          >
            <span style={{ color: "#71839c", fontSize: 11 }}>
              {message.length} characters
            </span>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={resetAnalysis}
                disabled={loading}
                style={{
                  background: "#1a273a",
                  border: "1px solid #304158",
                  color: "#a9b8ca",
                  borderRadius: 8,
                  padding: "11px 16px",
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                }}
              >
                <RotateCcw size={14} />
                Clear
              </button>

              <button
                onClick={analyzeMessage}
                disabled={!message.trim() || loading}
                style={{
                  background: "#347fe5",
                  border: "none",
                  color: "#fff",
                  borderRadius: 8,
                  padding: "11px 19px",
                  cursor:
                    !message.trim() || loading
                      ? "not-allowed"
                      : "pointer",
                  opacity: !message.trim() || loading ? 0.5 : 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontWeight: 600,
                }}
              >
                {loading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <ScanSearch size={15} />
                )}

                {loading ? "Analyzing..." : "Analyze Message"}
              </button>
            </div>
          </div>
        </motion.section>

        {/* SAFETY INFORMATION */}

        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "flex-start",
            padding: 16,
            background: "#11233a",
            border: "1px solid #203d60",
            borderRadius: 10,
            marginBottom: 28,
          }}
        >
          <Info size={17} color="#5798ff" style={{ flexShrink: 0 }} />

          <p
            style={{
              margin: 0,
              color: "#a7bad2",
              fontSize: 12,
              lineHeight: 1.7,
            }}
          >
            Never share real OTPs, passwords, banking details or other
            sensitive personal information while testing.
          </p>
        </div>

        {/* ERROR */}

        {error && (
          <div
            style={{
              display: "flex",
              gap: 12,
              padding: 16,
              marginBottom: 22,
              background: "#321b27",
              border: "1px solid #713447",
              borderRadius: 10,
              color: "#ff9ba8",
            }}
          >
            <XCircle size={19} />

            <div>
              <strong>Analysis Failed</strong>

              <p style={{ margin: "5px 0 0", fontSize: 12 }}>
                {error}. Check that the FastAPI backend is running.
              </p>
            </div>
          </div>
        )}

        {/* ANALYSIS RESULTS */}

        {result && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "#101a2b",
              border: "1px solid #26364c",
              borderRadius: 15,
              padding: 25,
              marginBottom: 25,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 15,
                marginBottom: 25,
              }}
            >
              <div>
                <div
                  style={{
                    color: "#8292a9",
                    fontSize: 11,
                    letterSpacing: 1,
                    marginBottom: 8,
                  }}
                >
                  ANALYSIS RESULTS
                </div>

                <h2 style={{ margin: 0, fontSize: 20 }}>
                  Security Assessment
                </h2>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: riskColor,
                  fontWeight: 700,
                }}
              >
                {result.score >= 60 ? (
                  <ShieldAlert size={19} />
                ) : result.score >= 25 ? (
                  <AlertTriangle size={19} />
                ) : (
                  <CheckCircle2 size={19} />
                )}

                {result.risk}
              </div>
            </div>

            {/* RISK STATISTICS */}

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 15,
                marginBottom: 25,
              }}
            >
              <div
                style={{
                  background: "#0b1423",
                  padding: 18,
                  borderRadius: 10,
                }}
              >
                <p style={{ color: "#8292a9", fontSize: 12 }}>
                  Risk Score
                </p>

                <strong style={{ fontSize: 30 }}>
                  {result.score}
                  <span style={{ fontSize: 13, color: "#8292a9" }}>
                    /100
                  </span>
                </strong>
              </div>

              <div
                style={{
                  background: "#0b1423",
                  padding: 18,
                  borderRadius: 10,
                }}
              >
                <p style={{ color: "#8292a9", fontSize: 12 }}>
                  Indicators Found
                </p>

                <strong style={{ fontSize: 30 }}>
                  {result.findings.length}
                </strong>
              </div>

              <div
                style={{
                  background: "#0b1423",
                  padding: 18,
                  borderRadius: 10,
                }}
              >
                <p style={{ color: "#8292a9", fontSize: 12 }}>
                  High Severity
                </p>

                <strong style={{ fontSize: 30, color: "#ff7180" }}>
                  {result.highCount}
                </strong>
              </div>
            </div>

            {/* DETECTED INDICATORS */}

            <h3 style={{ fontSize: 15, marginBottom: 15 }}>
              Detected Indicators
            </h3>

            {result.findings.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  padding: 17,
                  background: "#102d29",
                  borderRadius: 10,
                  color: "#65d9ac",
                }}
              >
                <CheckCircle2 size={19} />

                <div>
                  <strong>
                    No basic suspicious patterns detected
                  </strong>

                  <p
                    style={{
                      color: "#a0cbb9",
                      fontSize: 12,
                      marginBottom: 0,
                    }}
                  >
                    This does not prove that the message is safe.
                    More advanced checks may still be necessary.
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {result.findings.map((finding, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      gap: 13,
                      padding: 16,
                      background: "#0b1423",
                      border: "1px solid #26364c",
                      borderRadius: 10,
                    }}
                  >
                    <AlertTriangle
                      size={18}
                      color={
                        finding.severity === "high"
                          ? "#ff7180"
                          : finding.severity === "medium"
                          ? "#f5bb58"
                          : "#45d6a1"
                      }
                      style={{ flexShrink: 0 }}
                    />

                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: 13 }}>
                        {finding.title}
                      </strong>

                      <p
                        style={{
                          color: "#899ab1",
                          fontSize: 12,
                          lineHeight: 1.6,
                          marginBottom: 0,
                        }}
                      >
                        {finding.description}
                      </p>
                    </div>

                    <span
                      style={{
                        fontSize: 10,
                        color:
                          finding.severity === "high"
                            ? "#ff7180"
                            : finding.severity === "medium"
                            ? "#f5bb58"
                            : "#45d6a1",
                        textTransform: "uppercase",
                      }}
                    >
                      {finding.severity}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* SAFETY RECOMMENDATION */}

            <div
              style={{
                marginTop: 22,
                padding: 17,
                background: "#17263a",
                borderRadius: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  marginBottom: 8,
                }}
              >
                <LockKeyhole size={16} color="#5798ff" />

                <strong style={{ fontSize: 13 }}>
                  Safety Recommendation
                </strong>
              </div>

              <p
                style={{
                  margin: 0,
                  color: "#a9b8ca",
                  fontSize: 12,
                  lineHeight: 1.7,
                }}
              >
                {result.score >= 60
                  ? "Do not respond, click links or share personal information. Verify the message directly through the official organization."
                  : result.score >= 25
                  ? "Exercise caution. Verify the sender and any links independently before taking action."
                  : "No basic suspicious patterns were detected. Still verify the sender and avoid sharing sensitive information."}
              </p>
            </div>

            {/* GEMINI AI ANALYSIS */}

            <div
              style={{
                marginTop: 28,
                background: "#0b1423",
                border: "1px solid #29466b",
                borderRadius: 13,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "20px 22px",
                  background:
                    "linear-gradient(120deg, #122c4c, #17233d)",
                  borderBottom: "1px solid #29466b",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 11,
                      background: "#203f65",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Sparkles size={22} color="#7cb5ff" />
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: 17 }}>
                      Gemini AI Analysis
                    </h3>

                    <p
                      style={{
                        margin: "5px 0 0",
                        color: "#8da8c9",
                        fontSize: 11,
                      }}
                    >
                      AI-powered threat explanation and recommendations
                    </p>
                  </div>

                  {result.gemini_analysis?.status === "completed" && (
                    <span
                      style={{
                        color: "#45d6a1",
                        background: "#12352f",
                        border: "1px solid #245b4c",
                        borderRadius: 20,
                        padding: "6px 11px",
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      AI ANALYSIS COMPLETE
                    </span>
                  )}
                </div>

                {result.gemini_analysis?.model && (
                  <p
                    style={{
                      margin: "13px 0 0",
                      color: "#829ab8",
                      fontSize: 10,
                    }}
                  >
                    Powered by {result.gemini_analysis.model}
                  </p>
                )}
              </div>

              <div style={{ padding: 22 }}>
                {result.gemini_analysis?.status === "completed" ? (
                  <div style={{ display: "grid", gap: 17 }}>
                    {geminiSections.map((section) => {
                      const Icon = section.icon;

                      return (
                        <div
                          key={section.title}
                          style={{
                            padding: 17,
                            background: "#101c2d",
                            border: "1px solid #23354c",
                            borderRadius: 10,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 9,
                              marginBottom: 12,
                            }}
                          >
                            <Icon size={17} color={section.color} />

                            <h4 style={{ margin: 0, fontSize: 13 }}>
                              {section.title}
                            </h4>
                          </div>

                          <p
                            style={{
                              margin: 0,
                              color: "#b2c1d4",
                              fontSize: 12,
                              lineHeight: 1.85,
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {section.content || "No additional details provided."}
                          </p>
                        </div>
                      );
                    })}

                    <p
                      style={{
                        margin: 0,
                        color: "#71839c",
                        fontSize: 10,
                        lineHeight: 1.7,
                      }}
                    >
                      AI-generated analysis is informational and may not
                      always be accurate. Verify suspicious content
                      independently before taking action.
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems: "flex-start",
                    }}
                  >
                    <Info size={19} color="#f5bb58" />

                    <div>
                      <strong style={{ fontSize: 13 }}>
                        Gemini analysis unavailable
                      </strong>

                      <p
                        style={{
                          color: "#899ab1",
                          fontSize: 12,
                          lineHeight: 1.7,
                          marginBottom: 0,
                        }}
                      >
                        {result.gemini_analysis?.message ||
                          "AI analysis could not be generated. The basic scanner results are still available."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <p
              style={{
                color: "#71839c",
                fontSize: 11,
                lineHeight: 1.6,
                marginTop: 18,
              }}
            >
              {result.analysis_type}. This is a preliminary heuristic
              analysis, not a verified security verdict. It may produce
              false positives or miss sophisticated scams.
            </p>
          </motion.section>
        )}

        {/* WHAT THIS ANALYZER CHECKS */}

        {!result && !error && (
          <section>
            <h3 style={{ fontSize: 15, marginBottom: 17 }}>
              What this analyzer checks
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 14,
              }}
            >
              {[
                {
                  icon: AlertTriangle,
                  title: "Urgency Tactics",
                  description:
                    "Detects pressure and threatening language.",
                },
                {
                  icon: LockKeyhole,
                  title: "Sensitive Information",
                  description:
                    "Flags requests involving OTPs and passwords.",
                },
                {
                  icon: Link2,
                  title: "Suspicious Links",
                  description:
                    "Identifies external links and URL shorteners.",
                },
                {
                  icon: ClipboardCheck,
                  title: "Phishing Indicators",
                  description:
                    "Checks common account and payment scam phrases.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    style={{
                      background: "#101a2b",
                      border: "1px solid #1e2d43",
                      borderRadius: 12,
                      padding: 18,
                    }}
                  >
                    <Icon size={20} color="#5798ff" />

                    <h4
                      style={{
                        fontSize: 13,
                        margin: "13px 0 7px",
                      }}
                    >
                      {item.title}
                    </h4>

                    <p
                      style={{
                        fontSize: 11,
                        color: "#8292a9",
                        lineHeight: 1.6,
                        margin: 0,
                      }}
                    >
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FOOTER */}

        <footer
          style={{
            borderTop: "1px solid #1d2a3e",
            marginTop: 45,
            paddingTop: 20,
            color: "#667991",
            fontSize: 11,
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <span>ScamShield AI · Message Security</span>

          <span>
            <Sparkles
              size={12}
              style={{
                display: "inline",
                marginRight: 5,
              }}
            />
            Python Backend · Rule-Based + Gemini AI
          </span>
        </footer>
      </main>
    </div>
  );
}
