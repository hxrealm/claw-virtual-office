"use client";

import { GlobalSearch } from "@/components/GlobalSearch";
import { useTranslation } from "@/i18n/context";

export default function SearchPage() {
  const { t } = useTranslation();
  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 md:mb-8">
        <h1
          className="text-2xl md:text-3xl font-bold mb-1 md:mb-2"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-heading)" }}
        >
          {t("search.title")}
        </h1>
        <p className="text-sm md:text-base" style={{ color: "var(--text-secondary)" }}>
          {t("search.subtitle")}
        </p>
      </div>

      <GlobalSearch fullPage />
    </div>
  );
}
