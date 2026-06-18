"use client";

import { useState, useEffect } from "react";
import { List, Grid3X3 } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FileBrowser } from "@/components/FileBrowser";
import { useTranslation } from "@/i18n/context";

interface Workspace {
  id: string;
  name: string;
  emoji: string;
  path: string;
  agentName?: string;
  avatar?: string;
  vibe?: string;
}

export default function FilesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const { t } = useTranslation();

  const tAgentName = (workspaceId: string, fallback: string) => {
    const agentId = workspaceId === 'workspace' ? 'main' : workspaceId.replace('workspace-', '');
    const key = `agent.name.${agentId}`;
    const val = t(key);
    return val === key ? fallback : val;
  };

  useEffect(() => {
    fetch("/api/files/workspaces")
      .then((res) => res.json())
      .then((data) => {
        setWorkspaces(data.workspaces || []);
        if (data.workspaces.length > 0) {
          setSelectedWorkspace(data.workspaces[0].id);
        }
      })
      .catch(() => setWorkspaces([]));
  }, []);

  const handleWorkspaceSelect = (workspaceId: string) => {
    setSelectedWorkspace(workspaceId);
    setCurrentPath("");
  };

  const selectedWorkspaceData = workspaces.find((w) => w.id === selectedWorkspace);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: "0" }}>
      {/* Page header */}
      <div style={{ padding: "24px 24px 16px 24px" }}>
        <h1
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "24px",
            fontWeight: 700,
            letterSpacing: "-1px",
            color: "var(--text-primary)",
            marginBottom: "4px",
          }}
        >
          {t("files.title")}
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text-secondary)" }}>
          {t("files.browseWorkspaces")}
        </p>
      </div>

      {/* Two-column layout */}
      <div
        style={{
          display: "flex",
          flex: 1,
          overflow: "hidden",
          borderTop: "1px solid var(--border)",
        }}
      >
        {/* ── LEFT SIDEBAR: Workspace list ─────────────────────────────────── */}
        <aside
          style={{
            width: "240px",
            flexShrink: 0,
            borderRight: "1px solid var(--border)",
            overflow: "hidden auto",
            padding: "12px 0",
            backgroundColor: "var(--surface, var(--card))",
          }}
        >
          <p
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "var(--text-muted)",
              padding: "4px 16px 10px",
              textTransform: "uppercase",
            }}
          >
            {t("files.workspaces")}
          </p>

          {workspaces.map((workspace) => {
            const isSelected = selectedWorkspace === workspace.id;
            return (
              <button
                key={workspace.id}
                onClick={() => handleWorkspaceSelect(workspace.id)}
                style={{
                  width: "calc(100% - 16px)",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "10px 12px",
                  margin: "1px 8px",
                  borderRadius: "8px",
                  background: isSelected ? "var(--accent-soft)" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 150ms ease",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = "var(--surface-hover, rgba(255,255,255,0.05))";
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.background = "transparent";
                }}
              >
                {workspace.avatar ? (
                  <img
                    src={workspace.avatar}
                    alt=""
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      objectFit: "cover",
                      flexShrink: 0,
                      marginTop: 1,
                      border: isSelected ? "2px solid var(--accent)" : "2px solid var(--border)",
                      transition: "border-color 150ms ease",
                    }}
                  />
                ) : (
                  <span style={{ fontSize: "22px", lineHeight: "32px", flexShrink: 0, width: 32, textAlign: "center" }}>
                    {workspace.emoji}
                  </span>
                )}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: isSelected ? 600 : 500,
                      color: isSelected ? "var(--accent)" : "var(--text-primary)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      lineHeight: "18px",
                    }}
                  >
                    {tAgentName(workspace.id, workspace.name)}
                  </div>
                  {workspace.vibe && (
                    <div
                      title={workspace.vibe}
                      style={{
                        fontSize: "11px",
                        color: "var(--text-muted)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        marginTop: 2,
                        lineHeight: "15px",
                      }}
                    >
                      {workspace.vibe}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </aside>

        {/* ── RIGHT PANEL: File explorer ────────────────────────────────────── */}
        <main style={{ flex: 1, overflow: "hidden auto", display: "flex", flexDirection: "column" }}>
          {selectedWorkspace && selectedWorkspaceData ? (
            <>
              {/* Breadcrumb bar + view toggle */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 16px",
                  borderBottom: "1px solid var(--border)",
                  backgroundColor: "var(--surface, var(--card))",
                  flexShrink: 0,
                  gap: "12px",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Breadcrumbs
                    path={currentPath}
                    onNavigate={setCurrentPath}
                    prefix={selectedWorkspaceData.name}
                  />
                </div>

                {/* View mode toggle */}
                <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                  <button
                    onClick={() => setViewMode("list")}
                    title="Vista lista"
                    style={{
                      padding: "5px 7px",
                      borderRadius: "6px",
                      border: "none",
                      cursor: "pointer",
                      backgroundColor: viewMode === "list" ? "var(--accent)" : "transparent",
                      color: viewMode === "list" ? "var(--bg, #111)" : "var(--text-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 120ms ease",
                    }}
                  >
                    <List size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode("grid")}
                    title="Vista iconos"
                    style={{
                      padding: "5px 7px",
                      borderRadius: "6px",
                      border: "none",
                      cursor: "pointer",
                      backgroundColor: viewMode === "grid" ? "var(--accent)" : "transparent",
                      color: viewMode === "grid" ? "var(--bg, #111)" : "var(--text-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 120ms ease",
                    }}
                  >
                    <Grid3X3 size={15} />
                  </button>
                </div>
              </div>

              {/* File list */}
              <div style={{ flex: 1, padding: "0" }}>
                <FileBrowser
                  workspace={selectedWorkspace}
                  path={currentPath}
                  onNavigate={setCurrentPath}
                  viewMode={viewMode}
                />
              </div>
            </>
          ) : (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text-muted)",
                fontSize: "14px",
              }}
            >
              Selecciona un workspace para explorar sus archivos
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
