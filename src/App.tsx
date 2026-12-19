import { Analytics } from "@vercel/analytics/react";
import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import CaseStudy from "./pages/CaseStudy";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import {
  applyMarketingConsent,
  observePortfolioVisits,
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

  useEffect(() => {
    const syncAnalysis = (event: StorageEvent) => {
      if (event.key === CLARITY_CONSENT_KEY || event.key === null) setClarityConsent(readClarityConsent());
    };
    window.addEventListener("storage", syncAnalysis);
    return () => window.removeEventListener("storage", syncAnalysis);
  }, []);
  useEffect(() => observePortfolioVisits(clarityConsent === "accepted"), [clarityConsent]);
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
    if (clarityValue === "rejected") observePortfolioVisits(false);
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
          className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-h-[85dvh] max-w-xl overflow-y-auto rounded-xl border border-white/20 bg-zinc-950 p-5 text-white shadow-2xl">
          <h2 className="text-base font-semibold">Sua privacidade</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Com sua autorização, salvamos um código aleatório neste navegador para contar visitantes e usamos o Microsoft Clarity para mapas de calor e gravações de navegação. O Pixel da Meta mede anúncios. Você pode aceitar só a análise, aceitar ambos ou recusar.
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


function WhatsAppRecovery() {
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const route = useLocation();
  useEffect(() => { setLink(null); }, [route.pathname, route.hash]);
  useEffect(() => {
    const ua = navigator.userAgent;
    if (!/Instagram|FBAN|FBAV|FB_IAB/i.test(ua) || !/Android|iPhone|iPad/i.test(ua)) return;
    const handle = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.hasAttribute("data-wa-official-fallback")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.hostname !== "wa.me" || !/^\/[0-9]+\/?$/.test(url.pathname)) return;
      event.preventDefault();
      setCopied(false);
      setAttempted(false);
      setLink(url.href);
      // Keep the original click handlers and analytics; only replace default navigation.
    };
    document.addEventListener("click", handle, true);
    return () => document.removeEventListener("click", handle, true);
  }, []);
  useEffect(() => {
    if (!link) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setLink(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [link]);
  if (!link) return null;
  const url = new URL(link);
  const phone = url.pathname.replace(/[^0-9]/g, "");
  const query = new URLSearchParams({ phone, text: url.searchParams.get("text") || "" }).toString();
  const deepLink = /Android/i.test(navigator.userAgent)
    ? "intent://send?" + query + "#Intent;scheme=whatsapp;S.browser_fallback_url=" + encodeURIComponent(link) + ";end"
    : "whatsapp://send?" + query;
  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/70 p-4 sm:items-center" onClick={() => setLink(null)}>
      <section role="dialog" aria-modal="true" aria-labelledby="wa-recovery-title" className="w-full max-w-md rounded-2xl border border-violet-400/40 bg-zinc-950 p-5 text-white shadow-2xl" onClick={event => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="wa-recovery-title" className="text-xl font-bold">Vamos conversar?</h2>
          <button autoFocus type="button" aria-label="Fechar" className="rounded p-2" onClick={() => setLink(null)}>✕</button>
        </div>
        <p className="mt-2 text-sm text-zinc-300">Abra a conversa no WhatsApp ou escolha outra forma de contato.</p>
        <a href={deepLink} onClick={() => setAttempted(true)} className="mt-4 block rounded-xl bg-violet-300 px-4 py-3 text-center font-semibold text-zinc-950">Abrir aplicativo WhatsApp</a>
        <a href={link} data-wa-official-fallback="true" className="mt-2 block rounded-xl border border-zinc-600 px-4 py-3 text-center text-sm">Usar link oficial do WhatsApp</a>
        <p className="mt-3 text-sm text-zinc-300">{attempted ? "Não abriu? " : ""}Na página oficial, toque nos três pontinhos do Instagram e escolha “Abrir no WhatsApp”, se disponível.</p>
        <button type="button" className="mt-3 w-full rounded-xl border border-zinc-600 px-4 py-3 text-sm" onClick={async () => { try { await navigator.clipboard.writeText("+" + phone); setCopied(true); } catch { setCopied(false); } }}>{copied ? "Número copiado!" : "Copiar número"}</button>
        <p className="mt-1 select-all text-center text-xs text-zinc-400">+{phone}</p>
        <a href="/#orcamento" onClick={() => setLink(null)} className="mt-3 block text-center text-sm text-violet-300 underline">Prefiro deixar meu contato</a>
      </section>
    </div>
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
      <WhatsAppRecovery />
      <Analytics />
    </>
  );
}
