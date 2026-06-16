"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
  Home,
  FolderOpen,
  Brain,
  Building2,
  Clock,
  Puzzle,
  DollarSign,
  Settings,
  Calendar,
  Share2,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/i18n/context";

export function Dock() {
  const pathname = usePathname();
  const isOffice = pathname === "/office";
  const isMobile = useIsMobile();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { t } = useTranslation();

  const dockItems = [
    { href: "/", label: t("nav.dashboard"), icon: Home },
    { href: "/calendar", label: t("nav.calendar"), icon: Calendar },
    { href: "/social", label: t("nav.social"), icon: Share2 },
    { href: "/files", label: t("nav.files"), icon: FolderOpen },
    { href: "/memory", label: t("nav.reports"), icon: Brain },
    { href: "/office", label: t("nav.office"), icon: Building2 },
    { href: "/cron", label: t("nav.cron"), icon: Clock },
    { href: "/skills", label: t("nav.skills"), icon: Puzzle },
    { href: "/costs", label: t("nav.costs"), icon: DollarSign },
    { href: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  // Mobile: show top 5 in tab bar, rest in "more" drawer
  const mobileTabItems = dockItems.slice(0, 4);
  const mobileMoreItems = dockItems.slice(4);

  // Check if current path is in "more" items
  const isMoreActive = mobileMoreItems.some(
    (item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
  );

  if (isMobile) {
    return (
      <>
        {/* Bottom Tab Bar */}
        <nav
          className="dock-mobile"
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            height: "64px",
            backgroundColor: isOffice ? "var(--office-panel-bg-strong)" : "var(--surface)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderTop: isOffice
              ? "1px solid var(--office-panel-border)"
              : "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            padding: "0 4px",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
            zIndex: 50,
          }}
        >
          {mobileTabItems.map((item) => {
            const isActive =
              pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            const iconColor = isOffice
              ? isActive ? "var(--office-panel-text)" : "var(--office-panel-text-secondary)"
              : isActive ? "var(--accent)" : "var(--text-secondary)";
            const labelColor = isOffice
              ? isActive ? "var(--office-panel-text)" : "var(--office-panel-text-muted)"
              : isActive ? "var(--accent)" : "var(--text-muted)";

            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "2px",
                  minWidth: "56px",
                  minHeight: "44px",
                  padding: "4px 8px",
                  textDecoration: "none",
                  borderRadius: "8px",
                }}
              >
                <Icon style={{ width: "22px", height: "22px", color: iconColor, strokeWidth: isActive ? 2.5 : 2 }} />
                <span style={{ fontSize: "10px", fontWeight: isActive ? 600 : 500, color: labelColor }}>{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "2px",
              minWidth: "56px",
              minHeight: "44px",
              padding: "4px 8px",
              background: "none",
              border: "none",
              cursor: "pointer",
              borderRadius: "8px",
            }}
          >
            <Menu
              style={{
                width: "22px",
                height: "22px",
                color: isMoreActive
                  ? (isOffice ? "var(--office-panel-text)" : "var(--accent)")
                  : (isOffice ? "var(--office-panel-text-secondary)" : "var(--text-secondary)"),
                strokeWidth: isMoreActive ? 2.5 : 2,
              }}
            />
            <span
              style={{
                fontSize: "10px",
                fontWeight: isMoreActive ? 600 : 500,
                color: isMoreActive
                  ? (isOffice ? "var(--office-panel-text)" : "var(--accent)")
                  : (isOffice ? "var(--office-panel-text-muted)" : "var(--text-muted)"),
              }}
            >
              {t("nav.more")}
            </span>
          </button>
        </nav>

        {/* Drawer overlay */}
        {drawerOpen && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "var(--office-backdrop)",
              zIndex: 55,
            }}
            onClick={() => setDrawerOpen(false)}
          />
        )}

        {/* Drawer */}
        <div
          style={{
            position: "fixed",
            bottom: drawerOpen ? "64px" : "-100%",
            left: 0,
            right: 0,
            backgroundColor: isOffice ? "var(--office-panel-bg-strong)" : "var(--surface)",
            borderTop: isOffice ? "1px solid var(--office-panel-border)" : "1px solid var(--border)",
            borderRadius: "16px 16px 0 0",
            padding: "16px",
            paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
            zIndex: 56,
            transition: "bottom 0.3s ease",
            backdropFilter: isOffice ? "blur(24px)" : undefined,
            WebkitBackdropFilter: isOffice ? "blur(24px)" : undefined,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontFamily: "var(--font-heading)", fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>{t("nav.more")}</span>
            <button onClick={() => setDrawerOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: "8px" }}>
              <X style={{ width: "20px", height: "20px", color: "var(--text-secondary)" }} />
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
            {mobileMoreItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "16px 8px",
                    borderRadius: "12px",
                    backgroundColor: isActive
                      ? (isOffice ? "var(--office-panel-active)" : "var(--accent-soft)")
                      : (isOffice ? "var(--office-panel-chip)" : "var(--surface-elevated)"),
                    textDecoration: "none",
                    minHeight: "44px",
                  }}
                >
                  <Icon
                    style={{
                      width: "24px",
                      height: "24px",
                      color: isActive
                        ? (isOffice ? "var(--office-panel-text)" : "var(--accent)")
                        : (isOffice ? "var(--office-panel-text-secondary)" : "var(--text-secondary)"),
                    }}
                  />
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: isActive ? 600 : 500,
                      color: isActive
                        ? (isOffice ? "var(--office-panel-text)" : "var(--accent)")
                        : (isOffice ? "var(--office-panel-text-secondary)" : "var(--text-secondary)"),
                    }}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </>
    );
  }

  // Desktop: original sidebar dock
  return (
    <aside
      className="dock"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        width: "68px",
        backgroundColor: isOffice ? "var(--office-panel-bg)" : "var(--surface)",
        backdropFilter: isOffice ? "blur(20px)" : undefined,
        WebkitBackdropFilter: isOffice ? "blur(20px)" : undefined,
        borderRight: isOffice
          ? "1px solid var(--office-panel-border)"
          : "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "12px 6px",
        gap: "4px",
        zIndex: 50,
      }}
    >
      {dockItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        const Icon = item.icon;

        const iconColor = isOffice
          ? isActive ? "var(--office-panel-text)" : "var(--office-panel-text-secondary)"
          : isActive ? "var(--accent)" : "var(--text-secondary)";

        const labelColor = isOffice
          ? isActive ? "var(--office-panel-text)" : "var(--office-panel-text-muted)"
          : isActive ? "var(--accent)" : "var(--text-muted)";

        const activeBg = isOffice
          ? "var(--office-panel-active)"
          : "var(--accent-soft)";

        const hoverBg = isOffice
          ? "var(--office-panel-hover)"
          : "var(--surface-hover)";

        return (
          <Link
            key={item.href}
            href={item.href}
            className="dock-item group relative"
            style={{
              width: "56px",
              height: "56px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              borderRadius: "8px",
              backgroundColor: isActive ? activeBg : "transparent",
              transition: "all 150ms ease",
              position: "relative",
              textDecoration: "none",
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.backgroundColor = hoverBg;
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.backgroundColor = "transparent";
              }
            }}
          >
            <Icon
              style={{
                width: "22px",
                height: "22px",
                color: iconColor,
                strokeWidth: isActive ? 2.5 : 2,
              }}
            />

            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "9px",
                fontWeight: isActive ? 600 : 500,
                color: labelColor,
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "52px",
              }}
            >
              {item.label.split(" ")[0]}
            </span>

            <span
              className="absolute left-[72px] top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg text-sm whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50"
              style={{
                backgroundColor: "var(--surface-elevated)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
                fontSize: "12px",
                fontWeight: 500,
              }}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </aside>
  );
}
