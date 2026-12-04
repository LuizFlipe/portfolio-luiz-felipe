import { ArrowUpRight, Menu, MessageCircle, X } from "lucide-react";
import { PropsWithChildren, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import MotionEffects from "./MotionEffects";
import { bookingUrl, whatsappUrl } from "../config/site";
import { trackPortfolioEvent } from "../lib/analytics";

const nav = [
  { code: "01", label: "Projetos", href: "/#projetos" },
  { code: "02", label: "Sobre", href: "/sobre" },
  { code: "03", label: "Experiência", href: "/#experiencia" },
  { code: "04", label: "Planos", href: "/#planos" },
  { code: "05", label: "Contato", href: "/#contato" },
];

function getContactTarget(href: string) {
  if (href.startsWith("mailto:")) return "email";

  try {
    const url = new URL(href, window.location.href);
    const hostname = url.hostname.replace(/^www\./, "");

    if (hostname === "wa.me" || hostname.endsWith("whatsapp.com")) return "whatsapp";
    if (url.href.startsWith(bookingUrl())) return "booking";
    if (hostname === "linkedin.com" || hostname.endsWith(".linkedin.com")) return "linkedin";
    if (hostname === "instagram.com" || hostname.endsWith(".instagram.com")) return "instagram";
  } catch {
    return null;
  }

  return null;
}

function getContactLocation(link: HTMLAnchorElement) {
  if (link.dataset.contactLocation) return link.dataset.contactLocation;
  if (link.closest("#menu-mobile")) return "mobile_menu";
  if (link.closest("header")) return "header";
  if (link.closest(".about-cta")) return "about_cta";

  const section = link.closest<HTMLElement>("section[id]");
  if (section?.id) return section.id;

  return window.location.pathname === "/sobre" ? "about_page" : "page";
}

export default function Layout({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    const onContactClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest("a");
      if (!(link instanceof HTMLAnchorElement)) return;

      const target = getContactTarget(link.href);
      if (!target) return;

      trackPortfolioEvent({
        eventType: "contact_click",
        target,
        location: getContactLocation(link),
      });
    };

    document.addEventListener("click", onContactClick, true);
    return () => document.removeEventListener("click", onContactClick, true);
  }, []);

  return (
    <div className="min-h-screen bg-ink text-paper">
      <a
        className="skip-link"
        href="#conteudo-principal"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("conteudo-principal");
          main?.focus();
          main?.scrollIntoView({ block: "start" });
          window.history.replaceState(null, "", "#conteudo-principal");
        }}
      >
        Pular para o conteúdo
      </a>
      <MotionEffects />
      <div className="world-grid" aria-hidden="true" />
      <aside className="identity-rail" aria-hidden="true">
        <span>LF·01</span>
        <i />
        <span>ZL / SP</span>
        <small>PORTFOLIO / 2026</small>
      </aside>

      <header className="site-header fixed inset-x-0 top-0 z-50">
        <div className="page-shell flex h-20 items-center justify-between">
          <Link to="/" className="brand-lockup group flex items-center gap-3" aria-label="Página inicial">
            <span className="brand-mark grid h-9 w-9 place-items-center text-sm font-black">
              LF
            </span>
            <span className="hidden sm:block">
              <strong>Luiz Felipe</strong>
              <small>Product Designer · São Paulo</small>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
            {nav.map((item) => (
              item.href.startsWith("/#") ? (
                <a key={item.label} href={item.href} className="nav-link">
                  <small>{item.code}</small>{item.label}
                </a>
              ) : (
                <Link key={item.label} to={item.href} className="nav-link">
                  <small>{item.code}</small>{item.label}
                </Link>
              )
            ))}
          </nav>

          <a
            href={whatsappUrl("Olá, Luiz! Vi seu portfólio e gostaria de conversar sobre um projeto.")}
            target="_blank"
            rel="noreferrer"
            className="hud-contact hidden items-center gap-2 px-4 py-2 text-sm font-semibold md:flex"
          >
            <span>Falar no WhatsApp</span>
            <MessageCircle size={16} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {open && (
          <div id="menu-mobile" className="border-t border-white/10 bg-ink px-5 py-6 md:hidden">
            <nav className="page-shell flex flex-col gap-4" aria-label="Navegação mobile">
              {nav.map((item) => (
                item.href.startsWith("/#") ? (
                  <a key={item.label} href={item.href} onClick={() => setOpen(false)} className="text-2xl font-semibold">
                    <small className="mr-3 text-xs text-violet-300">{item.code}</small>{item.label}
                  </a>
                ) : (
                  <Link key={item.label} to={item.href} className="text-2xl font-semibold">
                    <small className="mr-3 text-xs text-violet-300">{item.code}</small>{item.label}
                  </Link>
                )
              ))}
              <div className="mt-3 flex flex-col gap-3 border-t border-white/10 pt-5">
                <a
                  href={whatsappUrl("Olá, Luiz! Vi seu portfólio e gostaria de conversar sobre um projeto.")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-violet-300"
                >
                  Falar no WhatsApp
                  <MessageCircle size={17} aria-hidden="true" />
                </a>
                <a
                  href={bookingUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-white/80"
                >
                  Agendar uma conversa
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="conteudo-principal" tabIndex={-1}>{children}</main>

      {!open && (
        <a
          href={whatsappUrl("Olá, Luiz! Vi seu portfólio e gostaria de conversar sobre um projeto.")}
          target="_blank"
          rel="noreferrer"
          data-contact-location="floating_whatsapp"
          aria-label="Falar com Luiz pelo WhatsApp"
          className="fixed right-4 z-40 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-violet-400 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-black/40 transition-colors hover:bg-violet-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300 sm:right-6 sm:px-5"
          style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <MessageCircle size={22} aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}

      <footer className="system-footer border-t border-white/10 pb-24 pt-10">
        <div className="page-shell flex flex-col justify-between gap-5 sm:flex-row">
          <span><i /> LF_OS · PORTFOLIO BUILD 2026</span>
          <span>PRODUCT DESIGNER · ZONA LESTE / SÃO PAULO</span>
        </div>
      </footer>
    </div>
  );
}
