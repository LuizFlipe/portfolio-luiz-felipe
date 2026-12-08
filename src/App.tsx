import { Analytics } from "@vercel/analytics/react";
import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import CaseStudy from "./pages/CaseStudy";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import {
  applyMarketingConsent,
  readMarketingConsent,
  saveMarketingConsent,
  trackMetaPage,
  type MarketingConsent,
} from "./lib/analytics";

const CLARITY_PROJECT_ID = "zpoebr21vi";
const CLARITY_CONSENT_KEY = "portfolio_clarity_consent_v1";
type ClarityChoice = "accepted" | "rejected" | "unset";
type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityFn };

function readClarityConsent(): ClarityChoice {
  try {
    const value = localStorage.getItem(CLARITY_CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : "unset";
  } catch { return "unset"; }
}

function applyClarityConsent(value: ClarityChoice) {
  const w = window as ClarityWindow;
  if (value !== "accepted") {
    w.clarity?.("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" });
    return;
  }
  if (!w.clarity) {
    const queued: ClarityFn = (...args: unknown[]) => {
      (queued.q ??= []).push(args);
    };
    w.clarity = queued;
    const script = document.createElement("script");
    script.async = true;
    script.id = "portfolio-clarity";
    script.src = "https://www.clarity.ms/tag/" + CLARITY_PROJECT_ID;
    w.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" });
    document.head.appendChild(script);
  } else {
    w.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" });
  }
}

function MarketingPreferences() {
  const { pathname } = useLocation();
  const [consent, setConsent] = useState<MarketingConsent>(readMarketingConsent);
  const [editing, setEditing] = useState(false);
  const [clarityConsent, setClarityConsent] = useState<ClarityChoice>(readClarityConsent);

  useEffect(() => { applyClarityConsent(clarityConsent); }, [clarityConsent]);

  useEffect(() => {
    applyMarketingConsent(consent);
    trackMetaPage(pathname);
  }, [consent, pathname]);

  function choose(value: Exclude<MarketingConsent, "unset">, clarityValue: Exclude<ClarityChoice, "unset">) {
    const wasClarityLoaded = Boolean((window as ClarityWindow).clarity);
    saveMarketingConsent(value);
    setConsent(value);
    try { localStorage.setItem(CLARITY_CONSENT_KEY, clarityValue); } catch { /* Session-only choice. */ }
    applyClarityConsent(clarityValue);
    setClarityConsent(clarityValue);
    setEditing(false);
    if (wasClarityLoaded && clarityValue === "rejected") window.location.reload();
  }

  return (
    <>
      <div className="bg-ink px-5 pb-5 text-center">
        <button type="button" onClick={() => setEditing(true)}
          className="text-xs text-white/70 underline underline-offset-4 hover:text-white">
          Preferências de privacidade
        </button>
      </div>
      {(consent === "unset" || clarityConsent === "unset" || editing) && (
        <section aria-label="Preferências de privacidade"
          className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl rounded-xl border border-white/20 bg-zinc-950 p-5 text-white shadow-2xl">
          <h2 className="text-base font-semibold">Sua privacidade</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Com sua autorização, usamos o Microsoft Clarity para mapas de calor e gravações de navegação, e o Pixel da Meta para medir anúncios. Você pode aceitar apenas a análise de navegação, aceitar ambos ou recusar sem afetar o uso do site.
          </p>
          <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noreferrer"
            className="mt-2 inline-block text-xs text-zinc-300 underline">
            Política de privacidade da Meta
          </a>
          <a href="https://privacy.microsoft.com/pt-br/privacystatement" target="_blank" rel="noreferrer" className="ml-3 mt-2 inline-block text-xs text-zinc-300 underline">Política de privacidade da Microsoft</a>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => choose("rejected", "rejected")}
              className="flex-1 rounded-md border border-zinc-500 px-4 py-2 text-sm font-semibold hover:bg-zinc-800">
              Recusar
            </button>
            <button type="button" onClick={() => choose("accepted", "accepted")}
              className="flex-1 rounded-md border border-zinc-500 px-4 py-2 text-sm font-semibold hover:bg-zinc-800">
              Aceitar ambos
            </button>
            <button type="button" onClick={() => choose("rejected", "accepted")} className="w-full rounded-md border border-zinc-500 px-4 py-2 text-sm font-semibold hover:bg-zinc-800">Aceitar apenas análise de navegação</button>
          </div>
        </section>
      )}
    </>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sobre" element={<About />} />
        <Route path="/case/:slug" element={<CaseStudy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <MarketingPreferences />
      <Analytics />
    </>
  );
}
