"use client";

import { useEffect, useState } from "react";
import { Settings, RefreshCw, Globe, Sun, Moon, Monitor, Palette } from "lucide-react";
import { useTheme, type ThemePreference } from '@/app/ThemeProvider';
import { SystemInfo } from "@/components/SystemInfo";
import { IntegrationStatus } from "@/components/IntegrationStatus";
import { QuickActions } from "@/components/QuickActions";
import { useTranslation } from "@/i18n/context";

interface SystemData {
  agent: {
    name: string;
    creature: string;
    emoji: string;
  };
  system: {
    uptime: number;
    uptimeFormatted: string;
    nodeVersion: string;
    model: string;
    workspacePath: string;
    platform: string;
    hostname: string;
    memory: {
      total: number;
      free: number;
      used: number;
    };
  };
  integrations: Array<{
    id: string;
    name: string;
    status: "connected" | "disconnected" | "configured" | "not_configured";
    icon: string;
    lastActivity: string | null;
  }>;
  timestamp: string;
}

export default function SettingsPage() {
  const [systemData, setSystemData] = useState<SystemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const { t, language, toggleLanguage, locale } = useTranslation();
  const { preference, setPreference, officeStyle, setOfficeStyle } = useTheme();

  const fetchSystemData = async () => {
    try {
      const res = await fetch("/api/system");
      const data = await res.json();
      setSystemData(data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error("Failed to fetch system data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemData();
    const interval = setInterval(fetchSystemData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    fetchSystemData();
  };

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1
            className="text-2xl md:text-3xl font-bold mb-1 md:mb-2 flex items-center gap-2 md:gap-3"
            style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}
          >
            <Settings className="w-6 h-6 md:w-8 md:h-8" style={{ color: "var(--accent)" }} />
            {t("settings.title")}
          </h1>
          <p className="text-sm md:text-base" style={{ color: "var(--text-secondary)" }}>
            {t("settings.description")}
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 w-full sm:w-auto"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--text-secondary)",
            border: "1px solid var(--border)"
          }}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {t("settings.refresh")}
        </button>
      </div>

      {/* Last Refresh Time */}
      {lastRefresh && (
        <div className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          {t("settings.lastUpdated")} {lastRefresh.toLocaleTimeString(locale)}
        </div>
      )}

      {/* Language Switcher */}
      <div className="mb-6">
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5" style={{ color: "var(--accent)" }} />
              <div>
                <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
                  {t("settings.language")}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {language === "en" ? "English" : "中文（简体）"}
                </p>
              </div>
            </div>
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all hover:opacity-90 active:scale-95"
              style={{
                backgroundColor: "var(--accent)",
                color: "white",
              }}
            >
              <Globe className="w-4 h-4" />
              {language === "en" ? t("settings.switchToZh") : t("settings.switchToEn")}
            </button>
          </div>
        </div>
      </div>

      {/* Theme Switcher */}
      <div className="mb-6">
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-3 mb-4">
            {preference === "light" ? (
              <Sun className="w-5 h-5" style={{ color: "var(--accent)" }} />
            ) : preference === "dark" ? (
              <Moon className="w-5 h-5" style={{ color: "var(--accent)" }} />
            ) : (
              <Monitor className="w-5 h-5" style={{ color: "var(--accent)" }} />
            )}
            <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
              {t("settings.theme")}
            </h3>
          </div>

          {/* Segmented Control */}
          <div
            className="flex rounded-lg p-1 gap-1"
            style={{ backgroundColor: "var(--surface-elevated)" }}
          >
            {([
              ["light", Sun, t("settings.themeLight")],
              ["system", Monitor, t("settings.themeSystem")],
              ["dark", Moon, t("settings.themeDark")],
            ] as const).map(([key, Icon, label]) => {
              const isActive = preference === key;
              return (
                <button
                  key={key}
                  onClick={() => setPreference(key as ThemePreference)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all"
                  style={{
                    backgroundColor: isActive ? "var(--card)" : "transparent",
                    color: isActive ? "var(--text-primary)" : "var(--text-muted)",
                    boxShadow: isActive ? "0 1px 2px rgba(0,0,0,0.15)" : "none",
                  }}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Office Style Picker */}
      <div className="mb-6">
        <div
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-5 h-5" style={{ color: "var(--accent)" }} />
            <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}>
              {t("settings.officeStyle")}
            </h3>
          </div>

          <div
            className="flex rounded-lg p-1 gap-1"
            style={{ backgroundColor: "var(--surface-elevated)" }}
          >
            {([
              ["modern", t("settings.officeStyleModern")],
              ["trendy", t("settings.officeStyleTrendy")],
              ["business", t("settings.officeStyleBusiness")],
            ] as const).map(([key, label]) => {
              const isActive = officeStyle === key;
              return (
                <button
                  key={key}
                  onClick={() => setOfficeStyle(key as "modern" | "trendy" | "business")}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all"
                  style={{
                    backgroundColor: isActive ? "var(--card)" : "transparent",
                    color: isActive ? "var(--text-primary)" : "var(--text-muted)",
                    boxShadow: isActive ? "0 1px 2px rgba(0,0,0,0.15)" : "none",
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* System Info - Full width on first row */}
        <div className="lg:col-span-2">
          <SystemInfo data={systemData} />
        </div>

        {/* Integration Status */}
        <div>
          <IntegrationStatus integrations={systemData?.integrations || null} />
        </div>

        {/* Quick Actions */}
        <div>
          <QuickActions onActionComplete={handleRefresh} />
        </div>
      </div>

      {/* Footer Info */}
      <div
        className="mt-6 md:mt-8 p-3 md:p-4 rounded-xl"
        style={{
          backgroundColor: "var(--settings-footer-bg)",
          border: "1px solid var(--border)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center justify-between text-sm" style={{ color: "var(--text-muted)" }}>
          <span>{t("settings.footerLeft")}</span>
          <span>{t("settings.footerRight")}</span>
        </div>
      </div>
    </div>
  );
}
