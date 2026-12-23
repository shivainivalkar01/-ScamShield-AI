
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Search,
  History,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Download,
  ExternalLink,
  X,
  Filter,
  CalendarDays,
  Globe,
  MessageSquare,
  Mail,
  Image as ImageIcon,
  ChevronDown,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type ScanRecord = {
  id: number;
  scan_type: string;
  input_text: string;
  risk_score: number;
  risk_level: string;
  findings: string[];
  urls: string[];
  result_data: Record<string, any>;
  created_at: string;
};

type DeleteTarget =
  | { type: "single"; id: number }
  | { type: "all" }
  | null;

const getRiskLabel = (risk: string) => {
  const normalized = risk?.toLowerCase();

  if (normalized === "high") return "High Risk";
  if (normalized === "medium") return "Medium Risk";
  if (normalized === "low") return "Low Risk";

  return risk || "Unknown";
};

const getRiskStyle = (risk: string) => {
  if (risk === "High Risk") {
    return "border-red-500/20 bg-red-500/10 text-red-400";
  }

  if (risk === "Medium Risk") {
    return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
  }

  if (risk === "Low Risk") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
  }

  return "border-slate-500/20 bg-slate-500/10 text-slate-400";
};

const getTypeIcon = (type: string) => {
  if (type === "URL Scan") return Globe;
  if (type === "Message Scan") return MessageSquare;
  if (type === "Email Scan") return Mail;
  return ImageIcon;
};

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return {
      date: "Unknown date",
      time: "Unknown time",
    };
  }

  return {
    date: date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }),
    time: date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
};

const formatTarget = (text: string) => {
  if (!text) return "Unknown target";

  return text.length > 75
    ? text.substring(0, 75) + "..."
    : text;
};

export default function ScanHistory() {
  const [scanRecords, setScanRecords] = useState<ScanRecord[]>([]);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All Risks");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [selectedScan, setSelectedScan] = useState<any>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/history`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load scan history.");
      }

      const data = await response.json();

      const records = (data.history || []).map((item: ScanRecord) => {
        const typeName =
          item.scan_type === "URL"
            ? "URL Scan"
            : item.scan_type === "Message"
            ? "Message Scan"
            : item.scan_type === "Email"
            ? "Email Scan"
            : item.scan_type === "Image"
            ? "Image Scan"
            : item.scan_type;

        return {
          ...item,
          type: typeName,
          target: formatTarget(item.input_text),
          risk: getRiskLabel(item.risk_level),
          score: item.risk_score,
          findings: Array.isArray(item.findings)
            ? item.findings
            : [],
          urls: Array.isArray(item.urls) ? item.urls : [],
          ...formatDateTime(item.created_at),
        };
      });

      setScanRecords(records);
    } catch (err) {
      console.error("History API Error:", err);
      setError(
        "Unable to connect to the backend. Please check whether the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredRecords = useMemo(() => {
    return scanRecords.filter((record: any) => {
      const matchesSearch =
        record.target.toLowerCase().includes(search.toLowerCase()) ||
        String(record.id).includes(search) ||
        record.input_text.toLowerCase().includes(search.toLowerCase());

      const matchesRisk =
        riskFilter === "All Risks" || record.risk === riskFilter;

      const matchesType =
        typeFilter === "All Types" || record.type === typeFilter;

      return matchesSearch && matchesRisk && matchesType;
    });
  }, [scanRecords, search, riskFilter, typeFilter]);

  const highRisk = scanRecords.filter(
    (record: any) => record.risk === "High Risk"
  ).length;

  const mediumRisk = scanRecords.filter(
    (record: any) => record.risk === "Medium Risk"
  ).length;

  const lowRisk = scanRecords.filter(
    (record: any) => record.risk === "Low Risk"
  ).length;

  const downloadReport = () => {
    const headers = [
      "Scan ID",
      "Target",
      "Scan Type",
      "Risk Level",
      "Risk Score",
      "Date",
      "Time",
      "Findings",
    ];

    const rows = filteredRecords.map((record: any) => [
      record.id,
      record.input_text,
      record.type,
      record.risk,
      record.score,
      record.date,
      record.time,
      record.findings.join("; "),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "scamshield-scan-history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Delete one scan or all scans
  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const endpoint =
        deleteTarget.type === "single"
          ? `${API_URL}/history/${deleteTarget.id}`
          : `${API_URL}/history`;

      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete scan history.");
      }

      if (
        deleteTarget.type === "single" &&
        selectedScan?.id === deleteTarget.id
      ) {
        setSelectedScan(null);
      }

      if (deleteTarget.type === "all") {
        setSelectedScan(null);
      }

      setDeleteTarget(null);

      await fetchHistory();
    } catch (err) {
      console.error("Delete History Error:", err);
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Something went wrong while deleting."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080e1b] text-white">
      <div className="mx-auto max-w-[1350px] px-6 py-8">

        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* Page Header */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-400">
                <History size={24} />
              </div>

              <span className="text-sm font-medium tracking-wide text-blue-400">
                SECURITY ACTIVITY
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Scan History
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
              Review previous security scans, monitor detected threats and
              export your scan activity reports.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={fetchHistory}
              disabled={loading || deleting}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-blue-500 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={downloadReport}
              disabled={filteredRecords.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={17} />
              Export CSV Report
            </button>

            <button
              onClick={() => {
                setDeleteError("");
                setDeleteTarget({ type: "all" });
              }}
              disabled={scanRecords.length === 0 || deleting}
              className="flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={17} />
              Clear All History
            </button>
          </div>
        </motion.div>

        {/* Delete Error */}

        {deleteError && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span>{deleteError}</span>
            <button
              onClick={() => setDeleteError("")}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}

        <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-slate-800 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Total Scans</p>
              <History className="text-blue-400" size={20} />
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              {scanRecords.length}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              Total saved scan records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">High Risk</p>
              <ShieldAlert className="text-red-400" size={20} />
            </div>

            <h2 className="mt-4 text-3xl font-bold text-red-400">
              {highRisk}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              High-risk scan records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Medium Risk</p>
              <AlertTriangle className="text-yellow-400" size={20} />
            </div>

            <h2 className="mt-4 text-3xl font-bold text-yellow-400">
              {mediumRisk}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              {mediumRisk} medium-risk scan records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101a2b] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Low Risk</p>
              <ShieldCheck className="text-emerald-400" size={20} />
            </div>

            <h2 className="mt-4 text-3xl font-bold text-emerald-400">
              {lowRisk}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              Low-risk scan records
            </p>
          </div>

        </div>

        {/* Scan Records */}

        <section className="rounded-2xl border border-slate-800 bg-[#101a2b]">

          <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-semibold">
                Recent Scan Activity
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Search and filter your saved security scan records.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search scans..."
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1423] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500 sm:w-52"
                />
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-700 bg-[#0b1423] py-2.5 pl-9 pr-9 text-sm text-slate-300 outline-none focus:border-blue-500 sm:w-40"
                >
                  <option>All Risks</option>
                  <option>High Risk</option>
                  <option>Medium Risk</option>
                  <option>Low Risk</option>
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#0b1423] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-blue-500"
              >
                <option>All Types</option>
                <option>URL Scan</option>
                <option>Message Scan</option>
                <option>Email Scan</option>
                <option>Image Scan</option>
              </select>

            </div>
          </div>

          {/* Loading State */}

          {loading && (
            <div className="flex flex-col items-center justify-center px-6 py-20">
              <Loader2
                size={35}
                className="animate-spin text-blue-400"
              />

              <p className="mt-4 text-sm text-slate-400">
                Loading scan history...
              </p>
            </div>
          )}

          {/* Error State */}

          {!loading && error && (
            <div className="px-6 py-16 text-center">
              <AlertTriangle
                size={35}
                className="mx-auto mb-4 text-red-400"
              />

              <h3 className="font-semibold text-red-400">
                Connection Error
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                {error}
              </p>

              <button
                onClick={fetchHistory}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-blue-500"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Records Table */}

          {!loading && !error && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-medium">
                        Scan Details
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Type
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Risk Level
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Score
                      </th>

                      <th className="px-6 py-4 font-medium">
                        Date & Time
                      </th>

                      <th className="px-6 py-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRecords.map((record: any, index) => {
                      const TypeIcon = getTypeIcon(record.type);

                      return (
                        <motion.tr
                          key={record.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.04 }}
                          className="border-b border-slate-800/70 transition hover:bg-white/[0.02]"
                        >
                          <td className="px-6 py-5">
                            <p className="max-w-[300px] break-words font-medium text-slate-200">
                              {record.target}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              SCAN-{String(record.id).padStart(4, "0")}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2 text-sm text-slate-400">
                              <TypeIcon
                                size={16}
                                className="text-blue-400"
                              />
                              {record.type}
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getRiskStyle(record.risk)}`}
                            >
                              {record.risk}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className="font-semibold text-slate-200">
                              {record.score}/100
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <p className="text-sm text-slate-300">
                              {record.date}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {record.time}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setSelectedScan(record)}
                                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-blue-500/50 hover:text-blue-400"
                              >
                                View Details
                                <ExternalLink size={13} />
                              </button>

                              <button
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteTarget({
                                    type: "single",
                                    id: record.id,
                                  });
                                }}
                                disabled={deleting}
                                title="Delete this scan"
                                aria-label={`Delete scan ${record.id}`}
                                className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-400 transition hover:border-red-500 hover:bg-red-500/20 disabled:opacity-40"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Empty State */}

              {filteredRecords.length === 0 && (
                <div className="px-6 py-16 text-center">
                  <Search
                    className="mx-auto mb-4 text-slate-600"
                    size={32}
                  />

                  <h3 className="font-semibold text-slate-300">
                    {scanRecords.length === 0
                      ? "No scan history available"
                      : "No scan records found"}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {scanRecords.length === 0
                      ? "Your completed scans will automatically appear here."
                      : "Try changing your search or filter criteria."}
                  </p>
                </div>
              )}

              <div className="flex flex-col justify-between gap-2 border-t border-slate-800 px-6 py-4 text-xs text-slate-500 sm:flex-row">
                <span>
                  Showing {filteredRecords.length} of {scanRecords.length} records
                </span>

                <span>
                  Connected to ScamShield AI Database
                </span>
              </div>
            </>
          )}

        </section>

        {/* Scan Details Modal */}

        {selectedScan && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setSelectedScan(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#101a2b] p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-400">
                    SCAN DETAILS
                  </p>

                  <h2 className="mt-1 text-xl font-semibold">
                    SCAN-{String(selectedScan.id).padStart(4, "0")}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedScan(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">

                <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-4">
                  <p className="text-xs text-slate-500">
                    Scanned Target / Input
                  </p>

                  <p className="mt-2 break-all text-sm leading-6 text-slate-200">
                    {selectedScan.input_text}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-4">
                    <p className="text-xs text-slate-500">
                      Scan Type
                    </p>

                    <p className="mt-2 text-sm text-slate-200">
                      {selectedScan.type}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-4">
                    <p className="text-xs text-slate-500">
                      Risk Score
                    </p>

                    <p className="mt-2 text-xl font-bold text-blue-400">
                      {selectedScan.score}/100
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0b1423] p-4">
                  <p className="mb-3 text-xs text-slate-500">
                    Risk Classification
                  </p>

                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getRiskStyle(selectedScan.risk)}`}
                  >
                    {selectedScan.risk}
                  </span>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <AlertTriangle
                      size={16}
                      className="text-yellow-400"
                    />
                    Detected Findings
                  </h3>

                  <div className="space-y-2">
                    {selectedScan.findings.length > 0 ? (
                      selectedScan.findings.map(
                        (finding: string, index: number) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 rounded-lg bg-[#0b1423] p-3 text-sm text-slate-300"
                          >
                            <AlertTriangle
                              size={15}
                              className="mt-0.5 shrink-0 text-yellow-400"
                            />
                            {finding}
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-sm text-slate-500">
                        No findings available.
                      </p>
                    )}
                  </div>
                </div>

                {selectedScan.urls?.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                      <Globe size={16} className="text-blue-400" />
                      Detected URLs
                    </h3>

                    <div className="space-y-2">
                      {selectedScan.urls.map(
                        (url: string, index: number) => (
                          <p
                            key={index}
                            className="break-all rounded-lg bg-[#0b1423] p-3 text-sm text-blue-400"
                          >
                            {url}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 border-t border-slate-800 pt-4 text-xs text-slate-500">
                  <CalendarDays size={15} />
                  {selectedScan.date} · {selectedScan.time}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}

        {deleteTarget && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => {
              if (!deleting) {
                setDeleteTarget(null);
                setDeleteError("");
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#101a2b] p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-red-400">
                    <Trash2 size={21} />
                  </div>

                  <div>
                    <p className="text-xs text-red-400">
                      CONFIRM DELETION
                    </p>

                    <h2 className="mt-1 text-lg font-semibold text-white">
                      {deleteTarget.type === "all"
                        ? "Clear All History?"
                        : "Delete Scan Record?"}
                    </h2>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!deleting) {
                      setDeleteTarget(null);
                      setDeleteError("");
                    }
                  }}
                  disabled={deleting}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-40"
                  aria-label="Close confirmation"
                >
                  <X size={19} />
                </button>
              </div>

              <p className="text-sm leading-6 text-slate-400">
                {deleteTarget.type === "all"
                  ? "Are you sure you want to permanently delete all saved scan records? This action cannot be undone."
                  : `Are you sure you want to permanently delete scan record SCAN-${String(deleteTarget.id).padStart(4, "0")}? This action cannot be undone.`}
              </p>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => {
                    setDeleteTarget(null);
                    setDeleteError("");
                  }}
                  disabled={deleting}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deleting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      {deleteTarget.type === "all"
                        ? "Delete All"
                        : "Delete Scan"}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        <p className="mt-6 text-center text-xs leading-6 text-slate-600">
          ScamShield AI · Scan history synchronized with the backend database.
        </p>

      </div>
    </main>
  );
}
