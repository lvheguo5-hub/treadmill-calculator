"use client";

import { useEffect, useSyncExternalStore } from "react";

type GoogleAnalyticsProps = {
  measurementId?: string;
};

type ConsentState = "unknown" | "granted" | "denied";

const measurementIdPattern = /^G-[A-Z0-9]+$/;
const internalTrafficCookie = "_internal=1";
const consentStorageKey = "analytics-consent-v1";
const consentChangeEvent = "analytics-consent-change";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
function readConsent(): ConsentState {
  const stored = window.localStorage.getItem(consentStorageKey);
  return stored === "granted" || stored === "denied" ? stored : "unknown";
}

function subscribeToConsent(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(consentChangeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(consentChangeEvent, listener);
  };
}

function clearAnalyticsCookies(measurementId: string) {
  const suffix = measurementId.slice(2).replaceAll("-", "_");
  const names = ["_ga", "_gid", "_gat", `_ga_${suffix}`];
  const hostname = window.location.hostname;
  const parentDomain = hostname.split(".").slice(-2).join(".");

  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${hostname}; SameSite=Lax`;
    if (parentDomain !== hostname) {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${parentDomain}; SameSite=Lax`;
    }
  }
}

function denyAnalytics(measurementId: string) {
  window.gtag?.('consent', 'update', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  clearAnalyticsCookies(measurementId);
}

export function GoogleAnalytics({
  measurementId,
}: GoogleAnalyticsProps) {
  const validMeasurementId =
    measurementId && measurementIdPattern.test(measurementId)
      ? measurementId
      : null;
  const consent = useSyncExternalStore(
    subscribeToConsent,
    readConsent,
    () => "unknown",
  );

  useEffect(() => {
    if (!validMeasurementId || consent !== "granted") {
      return;
    }

    window.dataLayer = window.dataLayer || [];
    const gtag: (...args: unknown[]) => void = function () {
      // gtag.js interprets Arguments as commands; plain arrays are not commands.
      // Match Google's official bootstrap while retaining the typed call signature.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
    window.gtag = gtag;

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    gtag('js', new Date());

    const isInternalTraffic = document.cookie
      .split(";")
      .some((cookie) => cookie.trim() === internalTrafficCookie);
    const analyticsConfig: Record<string, boolean | string> = {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    };
    if (isInternalTraffic) {
      gtag('set', { traffic_type: 'internal' });
      analyticsConfig.traffic_type = 'internal';
    }
    gtag('config', validMeasurementId, analyticsConfig);

    const scriptId = `ga4-${validMeasurementId}`;
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    const createdScript = !script;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${validMeasurementId}`;
      document.head.appendChild(script);
    }

    return () => {
      if (createdScript) {
        script?.remove();
      }
    };
  }, [consent, validMeasurementId]);

  if (!validMeasurementId) {
    return null;
  }

  const saveConsent = (next: Exclude<ConsentState, "unknown">) => {
    if (next === "denied") {
      denyAnalytics(validMeasurementId);
    }
    window.localStorage.setItem(consentStorageKey, next);
    window.dispatchEvent(new Event(consentChangeEvent));
  };

  const reopenSettings = () => {
    if (consent === "granted") {
      denyAnalytics(validMeasurementId);
    }
    window.localStorage.removeItem(consentStorageKey);
    window.dispatchEvent(new Event(consentChangeEvent));
  };

  if (consent !== "unknown") {
    return (
      <button
        className="analytics-consent analytics-consent--compact"
        type="button"
        onClick={reopenSettings}
      >
        Analytics settings
      </button>
    );
  }

  return (
    <aside
      className="analytics-consent"
      role="region"
      aria-label="Analytics choices"
    >
      <p>
        Google Analytics loads only if you allow it. We never send tool inputs,
        uploaded files, or project contents.
      </p>
      <div className="analytics-consent__actions">
        <button type="button" onClick={() => saveConsent("granted")}>
          Allow analytics
        </button>
        <button type="button" onClick={() => saveConsent("denied")}>
          No thanks
        </button>
      </div>
    </aside>
  );
}
