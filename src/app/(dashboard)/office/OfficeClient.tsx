'use client';

import { useCallback, useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/useIsMobile';
import { isOfficeDark } from '@/components/Office3D/officeTheme';
import { useTheme } from '@/app/ThemeProvider';
import { useTranslation } from "@/i18n/context";
import Office3D from '@/components/Office3D/Office3D';

const CANVAS_CHECK_INTERVAL_MS = 500;
const CANVAS_BOOT_TIMEOUT_MS = 5000;
const MAX_AUTO_RETRIES = 2;

function hasOfficeCanvas() {
  return typeof document !== 'undefined' && Boolean(document.querySelector('.office-3d-root canvas'));
}

export default function OfficeClient() {
  const [mounted, setMounted] = useState(false);
  const [renderKey, setRenderKey] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [status, setStatus] = useState<'booting' | 'retrying' | 'ready' | 'failed'>('booting');
  const isMobile = useIsMobile();
  const { t } = useTranslation();
  const { officeTheme } = useTheme();
  const isNight = isOfficeDark(officeTheme);
  const shellStyle = { backgroundColor: isNight ? '#0d1b2a' : '#f3efe7' };
  const overlayStyle = {
    backgroundColor: isNight ? 'rgba(2, 6, 23, 0.72)' : 'rgba(255, 255, 255, 0.82)',
    color: isNight ? '#f8fafc' : '#0f172a',
    border: `1px solid ${isNight ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)'}`,
  };
  const retryButtonStyle = {
    backgroundColor: isNight ? '#fbbf24' : '#0f172a',
    color: isNight ? '#0f172a' : '#f8fafc',
  };

  const remountOffice = useCallback((manual = false) => {
    if (manual) {
      setRetryCount(0);
    }
    setStatus('retrying');
    setRenderKey((current) => current + 1);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    if (hasOfficeCanvas()) {
      setStatus('ready');
      return;
    }

    setStatus(retryCount === 0 ? 'booting' : 'retrying');

    const intervalId = window.setInterval(() => {
      if (!hasOfficeCanvas()) {
        return;
      }

      setStatus('ready');
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    }, CANVAS_CHECK_INTERVAL_MS);

    const timeoutId = window.setTimeout(() => {
      if (hasOfficeCanvas()) {
        setStatus('ready');
        return;
      }

      if (retryCount < MAX_AUTO_RETRIES) {
        setRetryCount((current) => current + 1);
        setRenderKey((current) => current + 1);
        return;
      }

      setStatus('failed');
    }, CANVAS_BOOT_TIMEOUT_MS);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [mounted, renderKey, retryCount]);

  if (!mounted) {
    return (
      <div
        className={`fixed top-0 bottom-0 right-0 z-0 ${isMobile ? 'left-0' : 'left-[68px]'}`}
        style={shellStyle}
      />
    );
  }

  return (
    <>
      <Office3D key={renderKey} theme={officeTheme} />

      {status !== 'ready' && (
        <div className={`pointer-events-none fixed inset-y-0 right-0 z-10 flex items-center justify-center ${isMobile ? 'left-0' : 'left-[68px]'}`}>
          <div
            className="rounded-xl px-5 py-4 text-center text-sm shadow-2xl backdrop-blur"
            style={overlayStyle}
          >
            {status === 'failed' ? (
              <div className="pointer-events-auto space-y-3">
                <p>{t("office.timedOut")}</p>
                <button
                  type="button"
                  onClick={() => remountOffice(true)}
                  className="rounded-lg px-4 py-2 font-medium transition hover:opacity-90"
                  style={retryButtonStyle}
                >
                  {t("office.reload")}
                </button>
              </div>
            ) : (
              <p>
                {retryCount === 0
                  ? t("office.loading")
                  : t("office.loadingFailed", { retryCount: String(retryCount), maxRetries: String(MAX_AUTO_RETRIES) })}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
