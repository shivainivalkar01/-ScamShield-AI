
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  MessageSquareText,
  Mail,
  Image,
  History,
  FileBarChart,
  Settings,
  Bell,
  Plus,
  Globe,
  AlertTriangle,
  CheckCircle2,
  Activity,
  ShieldAlert,
  Menu,
  X,
  ChevronRight,
  LockKeyhole,
  RefreshCw,
  Loader2,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { motion } from "framer-motion";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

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

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/" },
  { label: "URL Scanner", icon: ScanSearch, href: "/url-scanner" },
  {
    label: "Message Analyzer",
    icon: MessageSquareText,
    href: "/message-analyzer",
  },
  { label: "Email Analyzer", icon: Mail, href: "/email-analyzer" },
  { label: "Image Scanner", icon: Image, href: "/image-scanner" },
];

const management = [
  { label: "Scan History", icon: History, href: "/scan-history" },
  { label: "Reports", icon: FileBarChart, href: "/reports" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

// NORMALIZE RISK LEVEL

const getRiskLevel = (record: ScanRecord) => {
  const risk = record.risk_level?.toLowerCase().trim();

  if (risk === "high" || risk === "high risk") {
    return "high";
  }

  if (risk === "medium" || risk === "medium risk") {
    return "medium";
  }

  if (
    risk === "low" ||
    risk === "low risk" ||
    risk === "safe"
  ) {
    return "low";
  }

  // Fallback: determine risk from score
  const score = Number(record.risk_score) || 0;

  if (score >= 60) return "high";
  if (score >= 25) return "medium";

  return "low";
};

const getScanIcon = (type: string) => {
  if (type === "URL") return Globe;
  if (type === "Message") return MessageSquareText;
  if (type === "Email") return Mail;
  return Image;
};

const getScanTypeName = (type: string) => {
  if (type === "URL") return "Website URL";
  if (type === "Message") return "SMS / Message";
  if (type === "Email") return "Email";
  if (type === "Image") return "Image";
  return type;
};

// DATE FORMATTER

const getScanDate = (dateString: string, today: Date | null) => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  const time = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (!today) {
    return (
      date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) + `, ${time}`
    );
  }

  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;

  return (
    date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) + `, ${time}`
  );
};

export default function Dashboard() {
  const pathname = usePathname();

  const activePage =
    pathname === "/"
      ? "Overview"
      : [...navigation, ...management].find(
          (item) => item.href === pathname
        )?.label || "Overview";

  const [period, setPeriod] = useState("Last 7 days");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [scanRecords, setScanRecords] = useState<ScanRecord[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  // FETCH LIVE DASHBOARD DATA

  const fetchDashboardData = async () => {
    try {
      setLoadingStats(true);
      setStatsError("");

      const response = await fetch(`${API_URL}/history`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to fetch dashboard statistics.");
      }

      const data = await response.json();

      const records: ScanRecord[] = Array.isArray(data.history)
        ? data.history
        : [];

      setScanRecords(records);
    } catch (error) {
      console.error("Dashboard API Error:", error);

      setStatsError(
        "Unable to load live statistics. Please check the backend connection."
      );
    } finally {
      setLoadingStats(false);
    }
  };

  // INITIALIZE DATE AND FETCH DATA

  useEffect(() => {
    setCurrentDate(new Date());
    fetchDashboardData();
  }, []);

  // LIVE STATISTICS

  const totalScans = scanRecords.length;

  const highRisk = scanRecords.filter(
    (record) => getRiskLevel(record) === "high"
  ).length;

  const mediumRisk = scanRecords.filter(
    (record) => getRiskLevel(record) === "medium"
  ).length;

  const lowRisk = scanRecords.filter(
    (record) => getRiskLevel(record) === "low"
  ).length;

  const threatsDetected = highRisk + mediumRisk;

  const protectionRate =
    totalScans > 0
      ? ((lowRisk / totalScans) * 100).toFixed(1)
      : "0.0";

  // DYNAMIC CHART DATA

  const chartData = useMemo(() => {
    const days =
      period === "Last 30 days"
        ? 30
        : period === "Last 90 days"
        ? 90
        : 7;

    if (!currentDate) return [];

    const today = currentDate;
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);

      date.setHours(0, 0, 0, 0);
      date.setDate(today.getDate() - i);

      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + 1);

      const dailyScans = scanRecords.filter((record) => {
        const scanDate = new Date(record.created_at);

        return (
          !Number.isNaN(scanDate.getTime()) &&
          scanDate >= date &&
          scanDate < nextDate
        );
      });

      const dailyThreats = dailyScans.filter((record) => {
        const risk = getRiskLevel(record);

        return risk === "high" || risk === "medium";
      }).length;

      data.push({
        day:
          days === 7
            ? date.toLocaleDateString("en-IN", {
                weekday: "short",
              })
            : date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
              }),
        scans: dailyScans.length,
        threats: dailyThreats,
      });
    }

    return data;
  }, [scanRecords, period, currentDate]);

  // STATISTICS CARDS

  const stats = [
    {
      label: "Total Scans",
      value: totalScans.toLocaleString("en-IN"),
      change: "Live",
      description: "saved scan records",
      icon: ScanSearch,
      color: "blue",
      direction: "neutral",
    },
    {
      label: "Threats Detected",
      value: threatsDetected.toLocaleString("en-IN"),
      change: "Live",
      description: "high + medium risk",
      icon: ShieldAlert,
      color: "red",
      direction: "neutral",
    },
    {
      label: "Safe Results",
      value: lowRisk.toLocaleString("en-IN"),
      change: "Live",
      description: "low-risk scans",
      icon: ShieldCheck,
      color: "green",
      direction: "neutral",
    },
    {
      label: "Protection Rate",
      value: `${protectionRate}%`,
      change: "Live",
      description: "low-risk scan share",
      icon: Activity,
      color: "purple",
      direction: "neutral",
    },
  ];

  // RECENT SCANS

  const recentScans = scanRecords.slice(0, 5).map((scan) => {
    const risk = getRiskLevel(scan);

    return {
      id: scan.id,
      name:
        scan.input_text.length > 48
          ? scan.input_text.substring(0, 48) + "..."
          : scan.input_text,
      type: getScanTypeName(scan.scan_type),
      icon: getScanIcon(scan.scan_type),
      date: getScanDate(scan.created_at, currentDate),
      score: Number(scan.risk_score) || 0,
      status:
        risk === "high"
          ? "High Risk"
          : risk === "medium"
          ? "Medium Risk"
          : "Safe",
      level:
        risk === "high"
          ? "danger"
          : risk === "medium"
          ? "warning"
          : "safe",
    };
  });

  const handleNavigation = () => {
    setMobileOpen(false);
  };

  return (
    <div className="dashboard-shell">
      {/* SIDEBAR */}

      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={22} />
          </div>

          <div>
            <div className="brand-name">ScamShield AI</div>
            <span className="brand-caption">DIGITAL PROTECTION</span>
          </div>

          <button
            className="icon-button mobile-menu"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={17} />
          </button>
        </div>

        <div>
          <p className="nav-label">WORKSPACE</p>

          <nav className="nav-list">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`nav-item ${
                    activePage === item.label ? "active" : ""
                  }`}
                  onClick={handleNavigation}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div style={{ marginTop: 30 }}>
          <p className="nav-label">MANAGEMENT</p>

          <nav className="nav-list">
            {management.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={handleNavigation}
                  className={`nav-item ${
                    activePage === item.label ? "active" : ""
                  }`}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="protection-card">
            <div className="protection-icon">
              <LockKeyhole size={16} />
            </div>

            <strong>Your digital safety matters</strong>

            <p>
              Analyze suspicious content before clicking,
              sharing or responding.
            </p>

            <Link
              href="/url-scanner"
              className="protection-link"
              onClick={handleNavigation}
            >
              Start a security scan <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}

      <main className="main-area">
        {/* TOPBAR */}

        <header className="topbar">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>

            <div className="breadcrumb">
              Workspace <span style={{ margin: "0 8px" }}>/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <button
              className="icon-button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={16} />
            </button>

            <div className="avatar">SA</div>
          </div>
        </header>

        {/* CONTENT */}

        <section className="content">
          {/* WELCOME */}

          <motion.div
            className="welcome-row"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div>
              <div className="eyebrow">
                <span
                  style={{
                    width: 7,
                    height: 7,
                    background: "#45d6a1",
                    borderRadius: "50%",
                    display: "inline-block",
                  }}
                />
                SECURITY INTELLIGENCE CENTER
              </div>

              <h1>Security Overview</h1>

              <p>
                Monitor suspicious activity and keep your digital
                interactions safer.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={fetchDashboardData}
                disabled={loadingStats}
                className="icon-button"
                title="Refresh dashboard statistics"
                aria-label="Refresh dashboard statistics"
              >
                {loadingStats ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <RefreshCw size={16} />
                )}
              </button>

              <Link
                href="/url-scanner"
                className="primary-button"
                onClick={handleNavigation}
              >
                <Plus size={16} />
                New Security Scan
              </Link>
            </div>
          </motion.div>

          {/* API ERROR */}

          {statsError && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {statsError}

              <button
                onClick={fetchDashboardData}
                className="ml-3 underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* STATISTICS */}

          <div className="stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.label}
                  className="stat-card"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.08,
                    duration: 0.4,
                  }}
                >
                  <div className="stat-top">
                    <span>{stat.label}</span>

                    <div className={`stat-icon ${stat.color}`}>
                      <Icon size={17} />
                    </div>
                  </div>

                  <div className="stat-value">
                    {loadingStats ? "..." : stat.value}
                  </div>

                  <div
                    className={`stat-change ${
                      stat.direction === "neutral" ? "neutral" : ""
                    }`}
                  >
                    {stat.change}

                    <span style={{ color: "#788aa3" }}>
                      {stat.description}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* ANALYTICS */}

          <div className="dashboard-grid">
            <motion.div
              className="panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="panel-heading">
                <div>
                  <h2>Security Activity</h2>
                  <p>
                    Actual scans and detected threats from your database
                  </p>
                </div>

                <select
                  className="period-select"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>

              <div className="chart-wrap">
                {loadingStats || !currentDate ? (
                  <div
                    style={{
                      height: "100%",
                      minHeight: 250,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#8292a9",
                      fontSize: 13,
                    }}
                  >
                    <Loader2
                      size={17}
                      className="animate-spin"
                      style={{ marginRight: 9 }}
                    />
                    Loading chart data...
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 10,
                        left: -15,
                        bottom: 5,
                      }}
                    >
                      <defs>
                        <linearGradient
                          id="scanGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#438cff"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#438cff"
                            stopOpacity={0}
                          />
                        </linearGradient>

                        <linearGradient
                          id="threatGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#f16b7a"
                            stopOpacity={0.22}
                          />
                          <stop
                            offset="95%"
                            stopColor="#f16b7a"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        stroke="rgba(148,163,184,0.10)"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8292a9", fontSize: 10 }}
                        dy={10}
                        interval={
                          period === "Last 7 days"
                            ? 0
                            : period === "Last 30 days"
                            ? 4
                            : 13
                        }
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8292a9", fontSize: 10 }}
                        width={35}
                        allowDecimals={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#142137",
                          border: "1px solid rgba(148,163,184,0.2)",
                          borderRadius: "9px",
                          color: "#fff",
                          fontSize: "11px",
                        }}
                        labelStyle={{
                          color: "#aabbd1",
                          marginBottom: 5,
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="scans"
                        name="Total scans"
                        stroke="#5798ff"
                        strokeWidth={2.5}
                        fill="url(#scanGradient)"
                        activeDot={{ r: 5 }}
                      />

                      <Area
                        type="monotone"
                        dataKey="threats"
                        name="Threats detected"
                        stroke="#f16b7a"
                        strokeWidth={2}
                        fill="url(#threatGradient)"
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="chart-legend">
                <span>
                  <i
                    className="legend-dot"
                    style={{ background: "#5798ff" }}
                  />
                  Total scans
                </span>

                <span>
                  <i
                    className="legend-dot"
                    style={{ background: "#f16b7a" }}
                  />
                  Threats detected
                </span>
              </div>

              {!loadingStats && totalScans === 0 && (
                <p
                  style={{
                    textAlign: "center",
                    color: "#8292a9",
                    fontSize: 11,
                    marginTop: 12,
                  }}
                >
                  No scan records available for the selected period.
                  Complete a scan to see your activity here.
                </p>
              )}
            </motion.div>

            {/* RISK PANEL */}

            <motion.div
              className="panel risk-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="panel-heading">
                <div>
                  <h2>Threat Intelligence</h2>
                  <p>Live risk overview</p>
                </div>

                <ShieldAlert size={18} color="#f16b7a" />
              </div>

              <div className="risk-meter-area">
                <div
                  className="risk-meter"
                  style={{
                    background: `conic-gradient(#f16b7a ${
                      totalScans > 0
                        ? (threatsDetected / totalScans) * 100
                        : 0
                    }%, #24344a 0%)`,
                  }}
                >
                  <div className="risk-meter-content">
                    <strong>
                      {totalScans > 0
                        ? (
                            (threatsDetected / totalScans) *
                            100
                          ).toFixed(1)
                        : "0.0"}
                      %
                    </strong>

                    <span>Threat share</span>
                  </div>
                </div>
              </div>

              <p className="risk-summary">
                {threatsDetected} of {totalScans} saved scans
                {" were classified as high or medium risk."}
              </p>

              <div className="risk-breakdown">
                <div className="risk-line">
                  <span>High-risk scans</span>
                  <strong>{highRisk}</strong>
                </div>

                <div className="risk-line">
                  <span>Medium-risk scans</span>
                  <strong>{mediumRisk}</strong>
                </div>

                <div className="risk-line">
                  <span>Low-risk scans</span>
                  <strong>{lowRisk}</strong>
                </div>
              </div>
            </motion.div>
          </div>

          {/* QUICK SCANNERS */}

          <div
            className="panel-heading"
            style={{ marginBottom: 14 }}
          >
            <div>
              <h2>Quick Security Scanners</h2>
              <p>Choose the content you want to analyze</p>
            </div>
          </div>

          <div className="quick-grid">
            {[
              {
                name: "Website URL",
                description: "Check suspicious links",
                icon: Globe,
                page: "URL Scanner",
                href: "/url-scanner",
              },
              {
                name: "SMS & Messages",
                description: "Analyze message content",
                icon: MessageSquareText,
                page: "Message Analyzer",
                href: "/message-analyzer",
              },
              {
                name: "Email Security",
                description: "Review phishing indicators",
                icon: Mail,
                page: "Email Analyzer",
                href: "/email-analyzer",
              },
              {
                name: "Image Analysis",
                description: "Inspect suspicious screenshots",
                icon: Image,
                page: "Image Scanner",
                href: "/image-scanner",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="quick-card"
                  onClick={handleNavigation}
                >
                  <div className="quick-icon">
                    <Icon size={18} />
                  </div>

                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </div>

                  <ChevronRight
                    size={14}
                    color="#7789a1"
                    style={{ marginLeft: "auto" }}
                  />
                </Link>
              );
            })}
          </div>

          {/* RECENT SCANS */}

          <div className="panel table-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent Scan Activity</h2>
                <p>
                  Latest analyzed items and their risk assessments
                </p>
              </div>

              <Link
                href="/scan-history"
                className="view-all"
                onClick={handleNavigation}
              >
                View all activity →
              </Link>
            </div>

            <div className="table-scroll">
              <table className="scan-table">
                <thead>
                  <tr>
                    <th>Scanned item</th>
                    <th>Date</th>
                    <th>Risk score</th>
                    <th>Assessment</th>
                  </tr>
                </thead>

                <tbody>
                  {loadingStats ? (
                    <tr>
                      <td
                        colSpan={4}
                        style={{
                          textAlign: "center",
                          padding: 30,
                        }}
                      >
                        Loading recent scans...
                      </td>
                    </tr>
                  ) : recentScans.length > 0 ? (
                    recentScans.map((scan) => {
                      const Icon = scan.icon;

                      return (
                        <tr key={scan.id}>
                          <td>
                            <div className="scan-name">
                              <div className="scan-type-icon">
                                <Icon size={14} />
                              </div>

                              <div>
                                <strong>{scan.name}</strong>
                                <span>{scan.type}</span>
                              </div>
                            </div>
                          </td>

                          <td>{scan.date}</td>

                          <td>
                            <span
                              className={`risk-score ${
                                scan.level === "danger"
                                  ? "high"
                                  : scan.level === "warning"
                                  ? "medium"
                                  : "low"
                              }`}
                            >
                              {scan.score}/100
                            </span>
                          </td>

                          <td>
                            <span className={`status ${scan.level}`}>
                              {scan.level === "safe" ? (
                                <CheckCircle2 size={11} />
                              ) : scan.level === "warning" ? (
                                <AlertTriangle size={11} />
                              ) : (
                                <ShieldAlert size={11} />
                              )}

                              {scan.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        style={{
                          textAlign: "center",
                          padding: 30,
                        }}
                      >
                        No scan history available. Your completed scans
                        will appear here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* FOOTER */}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginTop: 22,
              color: "#667991",
              fontSize: 10,
            }}
          >
            <span>
              ScamShield AI · Digital Protection Platform
            </span>

            <span>Live statistics · Backend database</span>
          </div>
        </section>
      </main>
    </div>
  );
}
