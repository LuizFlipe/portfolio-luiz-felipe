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

function MarketingPreferences() {
  const { pathname } = useLocation();
  const [consent, setConsent] = useState<MarketingConsent>(readMarketingConsent);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    applyMarketingConsent(consent);
    trackMetaPage(pathname);
  }, [consent, pathname]);

  function choose(value: Exclude<MarketingConsent, "unset">) {
    saveMarketingConsent(value);
    setConsent(value);
    setEditing(false);
  }

  return (
    <>
      <div className="bg-ink px-5 pb-5 text-center">
        <button type="button" onClick={() => setEditing(true)}
          className="text-xs text-white/70 underline underline-offset-4 hover:text-white">
          Preferências de publicidade
        </button>
      </div>
      {(consent === "unset" || editing) && (
        <section aria-label="Preferências de publicidade"
          className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl rounded-xl border border-white/20 bg-zinc-950 p-5 text-white shadow-2xl">
          <h2 className="text-base font-semibold">Sua privacidade</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Com sua autorização, usamos o Pixel da Meta para medir visitas, cliques e a eficácia de anúncios.
            Isso pode compartilhar dados de navegação com a Meta. Você pode recusar sem afetar o uso do portfólio
            e alterar sua escolha a qualquer momento.
          </p>
          <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noreferrer"
            className="mt-2 inline-block text-xs text-zinc-300 underline">
            Política de privacidade da Meta
          </a>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => choose("rejected")}
              className="flex-1 rounded-md border border-zinc-500 px-4 py-2 text-sm font-semibold hover:bg-zinc-800">
              Recusar
            </button>
            <button type="button" onClick={() => choose("accepted")}
              className="flex-1 rounded-md border border-zinc-500 px-4 py-2 text-sm font-semibold hover:bg-zinc-800">
              Aceitar
            </button>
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
