import Script from "next/script";

type GoogleAnalyticsProps = {
  measurementId?: string;
};

const measurementIdPattern = /^G-[A-Z0-9]+$/;
const internalTrafficCookie = "_internal=1";

export function GoogleAnalytics({
  measurementId,
}: GoogleAnalyticsProps) {
  if (!measurementId || !measurementIdPattern.test(measurementId)) {
    return null;
  }

  return (
    <>
      <Script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
var isInternalTraffic = document.cookie
  .split(';')
  .some(function(cookie) {
    return cookie.trim() === '${internalTrafficCookie}';
  });
var analyticsConfig = {
  allow_google_signals: false,
  allow_ad_personalization_signals: false
};
if (isInternalTraffic) {
  gtag('set', { traffic_type: 'internal' });
  analyticsConfig.traffic_type = 'internal';
}
gtag('config', '${measurementId}', analyticsConfig);`}
      </Script>
    </>
  );
}
