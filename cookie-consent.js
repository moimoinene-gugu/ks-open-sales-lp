/* Ks Open. - Analytics Cookie Consent */

(function () {
  "use strict";

  const GA_ID = "G-7VCDFDCBZS";
  const CONSENT_KEY = "ksopen_analytics_consent";
  const isJapanese = document.documentElement.lang.startsWith("ja");

  const text = isJapanese
    ? {
        title: "プライバシーについて",
        message: "当サイトでは、利用状況の分析とサービス改善のため、任意の分析用Cookieを使用します。",
        accept: "同意する",
        decline: "拒否する",
        privacy: "プライバシーポリシー",
        settings: "Cookie設定",
        url: "/ja/privacy.html"
      }
    : {
        title: "Your privacy matters.",
        message: "We use optional analytics cookies to understand website usage and improve your experience.",
        accept: "Accept",
        decline: "Decline",
        privacy: "Privacy Policy",
        settings: "Cookie Settings",
        url: "/privacy.html"
      };

  function getConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch {
      return null;
    }
  }

  function saveConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
      return true;
    } catch {
      return false;
    }
  }

  let analyticsLoaded = false;

  window["ga-disable-" + GA_ID] =
    getConsent() !== "accepted";

  function loadAnalytics() {
    if (analyticsLoaded) return;

    analyticsLoaded = true;
    window["ga-disable-" + GA_ID] = false;

    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });

    gtag("consent", "update", {
      analytics_storage: "granted"
    });

    gtag("js", new Date());

    gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement("script");
    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;

    document.head.appendChild(script);
  }

  function removeAnalyticsCookies() {
    document.cookie.split(";").forEach(function (cookie) {
      const name = cookie.split("=")[0].trim();

      if (name === "_ga" || name.startsWith("_ga_")) {
        ["", "; domain=" + location.hostname,
          "; domain=.ksopen.ca"].forEach(function (domain) {
          document.cookie =
            name + "=; Max-Age=0; path=/" + domain;
        });
      }
    });
  }

  function initializeConsent() {
    const banner = document.createElement("section");

    banner.id = "ks-cookie-banner";
    banner.className = "ks-cookie-banner";
    banner.setAttribute("aria-label", text.title);

    banner.innerHTML = `
      <h2>${text.title}</h2>
      <p>${text.message}</p>
      <a href="${text.url}">${text.privacy}</a>
      <div class="ks-cookie-actions">
        <button type="button" id="ks-cookie-decline">
          ${text.decline}
        </button>
        <button type="button" id="ks-cookie-accept">
          ${text.accept}
        </button>
      </div>
    `;

    document.body.appendChild(banner);

    const settings = document.createElement("button");
    settings.type = "button";
    settings.id = "ks-cookie-settings";
    settings.className = "ks-cookie-settings";
    settings.textContent = text.settings;

    document.body.appendChild(settings);

    function hideBanner() {
      banner.hidden = true;
      settings.hidden = false;
    }

    function showBanner() {
      banner.hidden = false;
      settings.hidden = true;
    }

    document
      .getElementById("ks-cookie-accept")
      .addEventListener("click", function () {
        saveConsent("accepted");
        loadAnalytics();
        hideBanner();
      });

    document
      .getElementById("ks-cookie-decline")
      .addEventListener("click", function () {
        const saved = saveConsent("declined");

        window["ga-disable-" + GA_ID] = true;
        removeAnalyticsCookies();

        hideBanner();

        if (analyticsLoaded && saved) {
          location.reload();
        }
      });

    settings.addEventListener("click", showBanner);

    const consent = getConsent();

    if (consent === "accepted") {
      loadAnalytics();
      hideBanner();
    } else if (consent === "declined") {
      hideBanner();
    } else {
      showBanner();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded", initializeConsent
    );
  } else {
    initializeConsent();
  }
})();
