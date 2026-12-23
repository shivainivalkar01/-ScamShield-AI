
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  User,
  ShieldCheck,
  Bell,
  ScanSearch,
  Lock,
  Eye,
  Save,
  CheckCircle2,
  Settings2,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";

type Profile = {
  name: string;
  email: string;
  role: string;
};

type Preferences = {
  emailAlerts: boolean;
  scanNotifications: boolean;
  weeklyReport: boolean;
  autoScan: boolean;
  detailedResults: boolean;
  saveHistory: boolean;
  twoFactor: boolean;
  privateMode: boolean;
};

const defaultProfile: Profile = {
  name: "Admin User",
  email: "admin@scamshield.ai",
  role: "Administrator",
};

const defaultPreferences: Preferences = {
  emailAlerts: true,
  scanNotifications: true,
  weeklyReport: false,
  autoScan: true,
  detailedResults: true,
  saveHistory: true,
  twoFactor: false,
  privateMode: false,
};

const storageKey = "scamshield-settings";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);

  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);

      if (stored) {
        const data = JSON.parse(stored);

        if (data.profile) {
          setProfile({ ...defaultProfile, ...data.profile });
        }

        if (data.preferences) {
          setPreferences({
            ...defaultPreferences,
            ...data.preferences,
          });
        }
      }
    } catch {
      console.error("Unable to load saved settings.");
    }

    setLoaded(true);
  }, []);

  const toggle = (key: keyof Preferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setSaved(false);
  };

  const handleSave = () => {
    if (!profile.name.trim() || !profile.email.trim()) {
      alert("Please enter your name and email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ profile, preferences })
      );

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      alert("Unable to save settings in this browser.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings?"
    );

    if (!confirmed) return;

    setProfile(defaultProfile);
    setPreferences(defaultPreferences);

    localStorage.removeItem(storageKey);
    setSaved(false);
  };

  const sections = [
    {
      id: "notifications",
      title: "Email Notifications",
      description: "Manage the security notifications you receive.",
      items: [
        {
          key: "emailAlerts" as const,
          label: "Email Security Alerts",
          description: "Receive alerts when a high-risk threat is detected.",
        },
        {
          key: "scanNotifications" as const,
          label: "Scan Notifications",
          description: "Get notified when a security scan is completed.",
        },
        {
          key: "weeklyReport" as const,
          label: "Weekly Security Report",
          description: "Receive a weekly summary of your scanning activity.",
        },
      ],
    },
    {
      id: "scan-preferences",
      title: "Scan Preferences",
      description: "Customize how ScamShield AI analyzes potential threats.",
      items: [
        {
          key: "autoScan" as const,
          label: "Automatic Analysis",
          description: "Enable automatic analysis when submitting content.",
        },
        {
          key: "detailedResults" as const,
          label: "Detailed Scan Results",
          description: "Display detailed findings and security recommendations.",
        },
        {
          key: "saveHistory" as const,
          label: "Save Scan History",
          description: "Keep a record of your previous security scans.",
        },
      ],
    },
    {
      id: "privacy-security",
      title: "Privacy & Security",
      description: "Manage your account security and privacy preferences.",
      items: [
        {
          key: "twoFactor" as const,
          label: "Two-Factor Authentication",
          description: "Enable an additional verification preference.",
        },
        {
          key: "privateMode" as const,
          label: "Private Scanning Mode",
          description: "Enable a privacy-focused scanning preference.",
        },
      ],
    },
  ];

  const navigation = [
    { icon: User, label: "Profile Settings", id: "profile" },
    { icon: Bell, label: "Notifications", id: "notifications" },
    { icon: ScanSearch, label: "Scan Preferences", id: "scan-preferences" },
    { icon: Lock, label: "Privacy & Security", id: "privacy-security" },
  ];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080e1b] text-slate-400">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080e1b] text-slate-200">
      <main className="mx-auto max-w-[1250px] px-5 py-8 md:px-8">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-blue-400">
                <Settings2 size={17} />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Configuration
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                Settings
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Manage your account, security and application preferences.
              </p>
            </div>

            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>
        </div>

        {saved && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400"
          >
            <CheckCircle2 size={18} />
            Settings updated successfully.
          </motion.div>
        )}

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <motion.aside
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="h-fit rounded-2xl border border-slate-800 bg-[#101a2b] p-5"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <ShieldCheck size={25} />
              </div>
              <div>
                <h2 className="font-semibold text-white">ScamShield AI</h2>
                <p className="text-xs text-slate-500">Security Console</p>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-5">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-slate-400 transition hover:bg-blue-500/10 hover:text-blue-400"
                >
                  <item.icon size={17} />
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-blue-500/15 bg-blue-500/5 p-4">
              <ShieldCheck size={20} className="mb-2 text-blue-400" />
              <p className="text-sm font-medium text-white">
                Stay Protected
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Review your security preferences regularly to maintain a safer
                digital experience.
              </p>
            </div>
          </motion.aside>

          <div className="space-y-6">
            <motion.section
              id="profile"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="scroll-mt-6 rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-400">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-white">Profile Settings</h2>
                  <p className="text-xs text-slate-500">
                    Manage your account information.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Full Name
                  </label>
                  <input
                    value={profile.name}
                    onChange={(e) => {
                      setProfile({ ...profile, name: e.target.value });
                      setSaved(false);
                    }}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-700 bg-[#080e1b] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => {
                      setProfile({ ...profile, email: e.target.value });
                      setSaved(false);
                    }}
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-slate-700 bg-[#080e1b] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Account Role
                  </label>
                  <input
                    value={profile.role}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-slate-800 bg-[#080e1b] px-4 py-3 text-sm text-slate-500 outline-none"
                  />
                </div>
              </div>
            </motion.section>

            {sections.map((section, index) => {
              const Icon = index === 0 ? Bell : index === 1 ? ScanSearch : Lock;

              return (
                <motion.section
                  id={section.id}
                  key={section.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="scroll-mt-6 rounded-2xl border border-slate-800 bg-[#101a2b] p-6"
                >
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-400">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-white">
                        {section.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {section.description}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800">
                    {section.items.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-200">
                            {item.label}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {item.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-label={item.label}
                          aria-checked={preferences[item.key]}
                          onClick={() => toggle(item.key)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                            preferences[item.key]
                              ? "bg-blue-600"
                              : "bg-slate-700"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                              preferences[item.key] ? "left-6" : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.section>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#101a2b] p-5">
              <div className="flex items-center gap-3">
                <Eye size={19} className="text-slate-400" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Your preferences
                  </p>
                  <p className="text-xs text-slate-500">
                    Your settings are stored locally in this browser.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  <RotateCcw size={16} />
                  Reset
                </button>

                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  <Save size={16} />
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
          ScamShield AI · Security Management Console
        </footer>
      </main>
    </div>
  );
}
