
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  FileBarChart,
  Download,
  RefreshCw,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  ScanSearch,
  AlertTriangle,
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type ScanRecord = {
  id: number;
  scan_type: string;
  input_text: string;
  risk_score: number;
  risk_level: string;
  findings: string[];
  urls: string[];
  created_at: string;
};

const getRiskLevel = (record: ScanRecord) => {
  const risk = record.risk_level?.toLowerCase().trim();
  const score = Number(record.risk_score) || 0;

  if (risk === "high" || risk === "high risk") return "high";
  if (risk === "medium" || risk === "medium risk") return "medium";

  if (
    risk === "low" ||
    risk === "low risk" ||
    risk === "safe"
  ) {
    return "low";
  }

  if (score >= 60) return "high";
  if (score >= 25) return "medium";

  return "low";
};

const getTypeName = (type: string) => {
  const normalized = type.toLowerCase();

  if (normalized === "url") return "URL";
  if (normalized === "message") return "Message";
  if (normalized === "email") return "Email";
  if (normalized === "image") return "Image";

  return type || "Other";
};

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ReportsPage() {
  const [records, setRecords] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("all");

  // Current date is initialized only in the browser.
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  // FETCH REPORT DATA

  const fetchReports = useCallback(async () => {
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
        throw new Error("Unable to load report data.");
      }

      const data = await response.json();

      setRecords(
        Array.isArray(data.history) ? data.history : []
      );
    } catch (err) {
      console.error("Reports API error:", err);

      setError(
        "Unable to load reports. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIALIZE DATE AND FETCH DATA

  useEffect(() => {
    setCurrentDate(new Date());
    fetchReports();
  }, [fetchReports]);

  // FILTER RECORDS

  const filteredRecords = useMemo(() => {
    if (period === "all") return records;

    if (!currentDate) return [];

    const days = Number(period);

    const cutoff = new Date(currentDate);
    cutoff.setDate(cutoff.getDate() - days);

    return records.filter((record) => {
      const date = new Date(record.created_at);

      return (
        !Number.isNaN(date.getTime()) &&
        date >= cutoff &&
        date <= currentDate
      );
    });
  }, [records, period, currentDate]);

  // STATISTICS

  const totalScans = filteredRecords.length;

  const highRisk = filteredRecords.filter(
    (record) => getRiskLevel(record) === "high"
  ).length;

  const mediumRisk = filteredRecords.filter(
    (record) => getRiskLevel(record) === "medium"
  ).length;

  const lowRisk = filteredRecords.filter(
    (record) => getRiskLevel(record) === "low"
  ).length;

  const threatCount = highRisk + mediumRisk;

  const protectionRate =
    totalScans > 0
      ? ((lowRisk / totalScans) * 100).toFixed(1)
      : "0.0";

  // SCAN TYPE BREAKDOWN

  const typeData = useMemo(() => {
    const types = ["URL", "Message", "Email", "Image"];

    return types.map((type) => ({
      type,
      scans: filteredRecords.filter(
        (record) => getTypeName(record.scan_type) === type
      ).length,
    }));
  }, [filteredRecords]);

  // DAILY ACTIVITY DATA

  const dailyData = useMemo(() => {
    if (!currentDate) return [];

    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(currentDate);

      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const daily = filteredRecords.filter((record) => {
        const scanDate = new Date(record.created_at);

        return (
          !Number.isNaN(scanDate.getTime()) &&
          scanDate >= date &&
          scanDate < nextDate
        );
      });

      result.push({
        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        scans: daily.length,
        threats: daily.filter((record) => {
          const risk = getRiskLevel(record);

          return risk === "high" || risk === "medium";
        }).length,
      });
    }

    return result;
  }, [filteredRecords, currentDate]);

  // DOWNLOAD CSV

  const downloadCSV = () => {
    if (filteredRecords.length === 0) return;

    const headers = [
      "Scan ID",
      "Scan Type",
      "Input",
      "Risk Score",
      "Risk Level",
      "Date",
    ];

    const rows = filteredRecords.map((record) => [
      record.id,
      getTypeName(record.scan_type),
      record.input_text,
      record.risk_score,
      getRiskLevel(record).toUpperCase(),
      record.created_at,
    ]);

    const escapeCSV = (value: unknown) => {
      const text = String(value ?? "");

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ScamShield-AI-Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // STATISTICS CARDS

  const stats = [
    {
      title: "Total Scans",
      value: totalScans,
      description: "Analyzed records",
      icon: ScanSearch,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Threats Detected",
      value: threatCount,
      description: "High and medium risk",
      icon: ShieldAlert,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      title: "Safe Results",
      value: lowRisk,
      description: "Low-risk records",
      icon: ShieldCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Protection Rate",
      value: `${protectionRate}%`,
      description: "Safe scan percentage",
      icon: AlertTriangle,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <main className="min-h-screen bg-[#0b1423] px-4 py-6 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                <FileBarChart size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-semibold sm:text-3xl">
                  Security Reports
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                  Overview of your security scanning activity
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchReports}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm transition hover:bg-slate-700 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <RefreshCw size={15} />
              )}
              Refresh
            </button>

            <button
              onClick={downloadCSV}
              disabled={loading || totalScans === 0}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </header>

        {/* REPORT FILTER */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              Report Overview
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Statistics calculated from saved scan records
            </p>
          </div>

          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="rounded-lg border border-slate-700 bg-[#142137] px-4 py-2.5 text-sm text-white outline-none"
          >
            <option value="all">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>

        {/* API ERROR */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}

            <button
              onClick={fetchReports}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-700/70 bg-[#142137] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    {stat.title}
                  </span>

                  <div
                    className={`rounded-lg p-2 ${stat.bg} ${stat.color}`}
                  >
                    <Icon size={19} />
                  </div>
                </div>

                <div className="mt-4 text-3xl font-semibold">
                  {loading || !currentDate ? "..." : stat.value}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* CHARTS */}

        <section className="mb-8 grid gap-6 xl:grid-cols-2">

          {/* SECURITY ACTIVITY */}

          <div className="rounded-2xl border border-slate-700/70 bg-[#142137] p-5">
            <h2 className="text-lg font-semibold">
              Security Activity
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Daily scan and threat activity over the last 7 days
            </p>

            <div className="mt-6 h-[280px]">
              {loading || !currentDate ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  <Loader2 size={17} className="mr-2 animate-spin" />
                  Loading chart...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient
                        id="reportScanGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#5798ff"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#5798ff"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="rgba(148,163,184,0.1)"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="day"
                      tick={{ fill: "#8292a9", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#8292a9", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#142137",
                        border: "1px solid #334155",
                        borderRadius: 8,
                        color: "#fff",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="scans"
                      name="Total scans"
                      stroke="#5798ff"
                      strokeWidth={2}
                      fill="url(#reportScanGradient)"
                    />

                    <Area
                      type="monotone"
                      dataKey="threats"
                      name="Threats"
                      stroke="#f16b7a"
                      strokeWidth={2}
                      fill="transparent"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* SCAN TYPE BREAKDOWN */}

          <div className="rounded-2xl border border-slate-700/70 bg-[#142137] p-5">
            <h2 className="text-lg font-semibold">
              Scan Type Breakdown
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Number of scans performed by category
            </p>

            <div className="mt-6 h-[280px]">
              {loading ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  Loading chart...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={typeData} barSize={35}>
                    <CartesianGrid
                      stroke="rgba(148,163,184,0.1)"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="type"
                      tick={{ fill: "#8292a9", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#8292a9", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#142137",
                        border: "1px solid #334155",
                        borderRadius: 8,
                        color: "#fff",
                      }}
                    />

                    <Bar
                      dataKey="scans"
                      name="Scans"
                      fill="#5798ff"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        {/* RISK DISTRIBUTION */}

        <section className="mb-8 rounded-2xl border border-slate-700/70 bg-[#142137] p-5">
          <h2 className="text-lg font-semibold">
            Risk Distribution
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Classification of analyzed content
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {[
              {
                label: "High Risk",
                count: highRisk,
                color: "bg-red-400",
                text: "text-red-400",
              },
              {
                label: "Medium Risk",
                count: mediumRisk,
                color: "bg-amber-400",
                text: "text-amber-400",
              },
              {
                label: "Low Risk",
                count: lowRisk,
                color: "bg-emerald-400",
                text: "text-emerald-400",
              },
            ].map((item) => {
              const percentage =
                totalScans > 0
                  ? (item.count / totalScans) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-300">
                      {item.label}
                    </span>

                    <strong className={item.text}>
                      {item.count}
                    </strong>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {percentage.toFixed(1)}% of total scans
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* REPORT RECORDS */}

        <section className="rounded-2xl border border-slate-700/70 bg-[#142137] p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Report Records
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Saved scans included in this report
              </p>
            </div>

            <span className="text-xs text-slate-400">
              {filteredRecords.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-xs text-slate-400">
                  <th className="px-3 py-3">Scan ID</th>
                  <th className="px-3 py-3">Scan Type</th>
                  <th className="px-3 py-3">Scanned Item</th>
                  <th className="px-3 py-3">Risk Score</th>
                  <th className="px-3 py-3">Assessment</th>
                  <th className="px-3 py-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-400"
                    >
                      Loading report records...
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-400"
                    >
                      No scan records found for this period.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.slice(0, 20).map((record) => {
                    const risk = getRiskLevel(record);

                    const riskClass =
                      risk === "high"
                        ? "text-red-400 bg-red-500/10"
                        : risk === "medium"
                        ? "text-amber-400 bg-amber-500/10"
                        : "text-emerald-400 bg-emerald-500/10";

                    return (
                      <tr
                        key={record.id}
                        className="border-b border-slate-700/50 last:border-0"
                      >
                        <td className="px-3 py-4 text-slate-400">
                          #{record.id}
                        </td>

                        <td className="px-3 py-4">
                          {getTypeName(record.scan_type)}
                        </td>

                        <td className="max-w-[220px] truncate px-3 py-4 text-slate-300">
                          {record.input_text}
                        </td>

                        <td className="px-3 py-4">
                          {Number(record.risk_score) || 0}/100
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`rounded-md px-2 py-1 text-xs font-medium ${riskClass}`}
                          >
                            {risk.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-3 py-4 text-slate-400">
                          {formatDate(record.created_at)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && filteredRecords.length > 20 && (
            <p className="mt-4 text-center text-xs text-slate-500">
              Showing the latest 20 records. Export CSV to get all records.
            </p>
          )}
        </section>

        {/* FOOTER */}

        <footer className="mt-8 flex flex-wrap justify-between gap-3 text-xs text-slate-500">
          <span>
            ScamShield AI · Digital Protection Platform
          </span>

          <span>
            Reports generated from backend scan history
          </span>
        </footer>
      </div>
    </main>
  );
}
