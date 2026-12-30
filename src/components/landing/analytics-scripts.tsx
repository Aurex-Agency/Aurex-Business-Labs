import Script from "next/script";
import {
  adsId,
  fathomSiteId,
  ga4Id,
  ghlTrackingId,
  gtmId,
  metaPixelId,
} from "@/lib/analytics";
export function AnalyticsScripts() {
  const googleTagId = ga4Id || adsId;
  const configuration = [ga4Id, adsId]
    .filter(Boolean)
    .map((id) => `gtag('config',${JSON.stringify(id)});`)
    .join("");
  return (
    <>
      {/* Next updates the canonical link after pushState. Use the new URL immediately. */}
      {fathomSiteId && (
        <Script
          id="fathom-analytics"
          src="https://cdn.usefathom.com/script.js"
          data-site={fathomSiteId}
          data-spa="auto"
          data-canonical="false"
          defer
          strategy="afterInteractive"
        />
      )}
      {/* autoConfig is off so Meta sends only the events the site chooses,
          never automatic button clicks from applicants who are later
          disqualified. */}
      {metaPixelId && (
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
        >{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('set','autoConfig',false,${JSON.stringify(metaPixelId)});fbq('init',${JSON.stringify(metaPixelId)});fbq('track','PageView');`}</Script>
      )}
      {ghlTrackingId && (
        // About 340 KB, so it loads once the page is idle. It records visits
        // and form submissions for attribution in GoHighLevel.
        <Script
          id="ghl-tracking"
          src="https://link.msgsndr.com/js/external-tracking.js"
          data-tracking-id={ghlTrackingId}
          strategy="lazyOnload"
        />
      )}
      {gtmId && (
        <Script
          id="gtm"
          strategy="afterInteractive"
        >{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}</Script>
      )}
      {googleTagId && (
        <>
          <Script
            id="google-tag-config"
            strategy="afterInteractive"
          >{`window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};gtag('js',new Date());${configuration}`}</Script>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`}
            strategy="afterInteractive"
          />
        </>
      )}
    </>
  );
}
