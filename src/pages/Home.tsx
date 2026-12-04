import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Circle,
  LayoutDashboard,
  Mail,
  MessageCircle,
  PanelsTopLeft,
  Smartphone,
  Store,
  Utensils,
} from "lucide-react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import ProjectVisual from "../components/ProjectVisual";
import Seo from "../components/Seo";
import { bookingUrl, emailUrl, siteConfig, whatsappUrl } from "../config/site";
import { brands, cases, experience } from "../data/portfolio";
import { trackPortfolioEvent } from "../lib/analytics";

const selectedSlugs = [
  "lumea-estetica-avancada",
  "emerson-psicologia-sexologia",
  "bravus-agendamento",
  "fluxo-financas-pessoais",
  "clinica-viver-bem",
  "malia-moda-zl",
];

const selectedCases = selectedSlugs
  .map((slug) => cases.find((project) => project.slug === slug))
  .filter((project): project is (typeof cases)[number] => Boolean(project));

const otherCases = cases.filter((project) => !selectedSlugs.includes(project.slug));

const services = [
  {
    icon: Store,
    title: "Sites institucionais",
    text: "Apresente seu negócio com clareza e transforme visitas em conversas e pedidos.",
  },
  {
    icon: PanelsTopLeft,
    title: "Landing pages",
    text: "Divulgue uma oferta específica com uma página direta, rápida e preparada para converter.",
  },
  {
    icon: CalendarCheck,
    title: "Agendamento online",
    text: "Permita que seus clientes consultem e reservem horários pelo celular.",
  },
  {
    icon: Utensils,
    title: "Cardápio e delivery",
    text: "Receba mais pedidos sem depender apenas das redes sociais.",
  },
  {
    icon: LayoutDashboard,
    title: "Sistemas internos simples",
    text: "Organize serviços, preços e informações em um único lugar.",
  },
  {
    icon: Smartphone,
    title: "Protótipos funcionais",
    text: "Teste uma ideia na prática antes de investir no desenvolvimento completo.",
  },
];

const plans = [
  {
    id: "essencial",
    name: "Essencial",
    price: 79,
    regular: 99,
    description: "Para quem quer começar a ter uma presença profissional na internet.",
    features: ["Site de uma página", "Apresentação de serviços e galeria", "Integração com WhatsApp e Instagram"],
    example: "LUMÉA",
    examplePath: "/case/lumea-estetica-avancada",
  },
  {
    id: "profissional",
    name: "Profissional",
    price: 149,
    regular: 179,
    description: "Para negócios que precisam apresentar sua estrutura e facilitar o atendimento.",
    features: ["Site com até 5 páginas", "Domínio próprio", "Apresentação de equipe e serviços", "Agendamento online", "SEO básico"],
    example: "Bravus",
    examplePath: "/case/bravus-agendamento",
  },
  {
    id: "vitrine-digital",
    name: "Vitrine Digital",
    price: 199,
    regular: 249,
    description: "Para lojas que querem divulgar produtos e receber pedidos pelo WhatsApp.",
    features: ["Catálogo com até 30 produtos", "Painel de gerenciamento", "Categorias e filtros", "Pedidos pelo WhatsApp"],
    example: "Malia",
    examplePath: "/case/malia-moda-zl",
  },
  {
    id: "ecommerce-premium",
    name: "E-commerce Premium",
    price: 329,
    regular: 399,
    description: "Para vender online com uma loja completa e gestão de pedidos.",
    features: ["Loja com até 50 produtos", "Carrinho e pagamento via Pix e cartão", "Gestão de estoque, pedidos e vendas", "Frete e cupons"],
    example: "Maison Boutique",
    exampleUrl: "https://maison-boutique-bag.lovable.app/",
  },
];

const homeDescription =
  "Portfólio de Luiz Felipe, Product Designer com experiência em produtos financeiros, mobile, pesquisa, estratégia e interfaces orientadas por dados.";

function QuoteForm() {
  function submitQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const business = String(form.get("business") ?? "").trim();
    const service = String(form.get("service") ?? "");
    const details = String(form.get("details") ?? "").trim();
    const message = [
      "Olá, Luiz! Gostaria de solicitar um orçamento pelo portfólio.",
      "",
      "Nome: " + name,
      "Negócio: " + (business || "Não informado"),
      "Solução: " + service,
      "Sobre o projeto: " + details,
    ].join("\n");
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const viaEmail = submitter?.getAttribute("value") === "email";
    trackPortfolioEvent({
      eventType: "contact_click",
      target: viaEmail ? "email" : "whatsapp",
      location: "quote_form",
    });
    window.location.href = viaEmail
      ? emailUrl("Solicitação de orçamento pelo portfólio") + "&body=" + encodeURIComponent(message)
      : whatsappUrl(message);
  }

  const fieldClass = "mt-2 block w-full min-w-0 rounded-lg border border-white/20 bg-zinc-950 px-3 py-3 text-base text-white placeholder:text-white/45 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/50";

  return (
    <div id="orcamento" className="mt-6 scroll-mt-28 rounded-2xl border border-white/15 bg-white/[0.03] p-5 sm:p-8">
      <span className="section-label">ORÇAMENTO / SEM COMPROMISSO</span>
      <h3 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">Conte um pouco sobre seu projeto.</h3>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">Preencha os campos e escolha como prefere conversar. Seu pedido será preparado para você enviar pelo WhatsApp ou e-mail.</p>
      <form onSubmit={submitQuote} className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-white/90">
          Seu nome *
          <input name="name" autoComplete="name" required maxLength={100} className={fieldClass} placeholder="Como posso chamar você?" />
        </label>
        <label className="text-sm font-medium text-white/90">
          Nome do negócio (opcional)
          <input name="business" autoComplete="organization" maxLength={120} className={fieldClass} placeholder="Nome da empresa ou marca" />
        </label>
        <label className="text-sm font-medium text-white/90 sm:col-span-2">
          O que você precisa? *
          <select name="service" required defaultValue="" className={fieldClass}>
            <option value="" disabled>Selecione uma opção</option>
            <option>Site institucional</option>
            <option>Landing page</option>
            <option>Loja virtual ou catálogo</option>
            <option>Agendamento online</option>
            <option>Sistema ou aplicativo</option>
            <option>Ainda não sei, preciso de orientação</option>
          </select>
        </label>
        <label className="text-sm font-medium text-white/90 sm:col-span-2">
          Conte sobre sua ideia *
          <textarea name="details" required rows={4} maxLength={1200} className={fieldClass} placeholder="O que deseja criar ou melhorar?" />
        </label>
        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:flex-wrap">
          <button type="submit" name="channel" value="whatsapp" className="contact-button primary">
            Continuar no WhatsApp <MessageCircle size={18} aria-hidden="true" />
          </button>
          <button type="submit" name="channel" value="email" className="contact-button">
            Continuar por e-mail <Mail size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="text-xs leading-5 text-white/60 sm:col-span-2">Os campos não são armazenados pelo formulário. Revise e envie a mensagem no aplicativo escolhido para concluir o contato.</p>
      </form>
    </div>
  );
}

export default function Home() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    jobTitle: siteConfig.role,
    email: siteConfig.email,
    url: siteConfig.canonicalBaseUrl || undefined,
    sameAs: [siteConfig.social.linkedin, siteConfig.social.instagram],
    address: {
      "@type": "PostalAddress",
      addressLocality: "São Paulo",
      addressRegion: "SP",
      addressCountry: "BR",
    },
  };

  return (
    <Layout>
      <Seo
        title="Luiz Felipe — Product Designer"
        description={homeDescription}
        path="/"
        image="/og/home.png"
        jsonLd={personSchema}
      />

      <section className="hero-section">
        <div className="page-shell relative z-10 pt-36 sm:pt-44">
          <div className="hero-statusbar mb-8 flex flex-wrap items-center justify-between gap-4 pb-5">
            <span>LUIZ FELIPE / PRODUCT DESIGNER / ZL-SP</span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
              DISPONÍVEL PARA NOVOS PROJETOS
            </span>
          </div>

          <div className="hero-signal hero-signal-wide">
            <div className="hero-primary">
              <p className="hero-eyebrow">DESIGN DE PRODUTO · PESQUISA · ESTRATÉGIA · INTERFACE</p>
              <h1 className="hero-title">
                <span>PRODUTOS</span>
                <span className="outline-text">CLAROS.</span>
                <span>EXPERIÊNCIAS</span>
                <span className="text-violet-400">MEMORÁVEIS.</span>
              </h1>

              <div className="hero-intro hero-intro-refined">
                <div>
                  <p className="hero-specialty">
                    Product Designer com experiência em produtos financeiros, mobile, pesquisa,
                    estratégia e interfaces orientadas por dados.
                  </p>
                  <p>Transformo problemas complexos em experiências digitais simples, humanas e confiáveis.</p>
                </div>
                <div>
                  <a
                    href={whatsappUrl("Olá, Luiz! Vi seu portfólio e gostaria de conversar sobre um projeto.")}
                    target="_blank"
                    rel="noreferrer"
                    data-contact-location="hero"
                    className="signal-button signal-button-primary"
                  >
                    Falar no WhatsApp
                    <MessageCircle size={16} aria-hidden="true" />
                  </a>
                  <a
                    href="#projetos"
                    className="signal-button"
                    onClick={() =>
                      trackPortfolioEvent({ eventType: "cta_click", target: "view_cases", location: "hero" })
                    }
                  >
                    Ver cases
                    <ArrowDown size={16} />
                  </a>
                  <a
                    href="#planos"
                    className="signal-button"
                    onClick={() =>
                      trackPortfolioEvent({ eventType: "cta_click", target: "plans", location: "hero" })
                    }
                  >
                    Ver planos e preços
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-capabilities" aria-label="Áreas de atuação">
            <span>01 / Research</span>
            <span>02 / Product Strategy</span>
            <span>03 / UX & UI</span>
            <span>04 / Design Systems</span>
          </div>
        </div>

        <div className="hero-orb hero-orb-a" aria-hidden="true" />
        <div className="hero-orb hero-orb-b" aria-hidden="true" />
      </section>

      <section className="proof-section border-y border-white/10" aria-labelledby="proof-title">
        <div className="page-shell proof-layout">
          <div>
            <span className="section-label">EXPERIÊNCIA / CONTEXTO</span>
            <h2 id="proof-title">Experiência em projetos para</h2>
            <p>
              Produtos financeiros, dados e experiências B2B construídos em contextos e equipes diferentes.
            </p>
          </div>
          <div className="brand-proof-list" aria-label="Marcas relacionadas a projetos">
            {brands.map((brand) => (
              <span key={brand}>
                {brand}
                <Circle size={5} aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="planos" aria-labelledby="plans-title" className="section-space scroll-mt-24 border-b border-white/10">
        <div className="page-shell">
          <span className="section-label">SITES E LOJAS VIRTUAIS POR ASSINATURA</span>
          <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h2 id="plans-title" className="section-heading max-w-3xl">
                Escolha o plano <span className="text-violet-400">do seu negócio.</span>
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">
                Criação do site inclusa, sem taxa inicial. Tenha uma presença digital profissional
                com hospedagem, manutenção e suporte por uma mensalidade.
              </p>
            </div>
            <div className="self-start rounded-full border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-200 lg:self-end">
              Condição especial para os 5 primeiros clientes
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan) => (
              <article key={plan.id} className={`relative flex min-w-0 flex-col rounded-2xl border p-5 sm:p-6 ${plan.id === "profissional" ? "border-violet-400/70 bg-violet-500/10" : "border-white/15 bg-white/[0.03]"}`}>
                <div className="min-h-[7rem]">
                  <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/65">{plan.description}</p>
                </div>
                <div className="mt-5 border-b border-white/10 pb-6">
                  <p className="text-sm text-white/60">De <s>R$ {plan.regular}/mês</s></p>
                  <p className="mt-1 flex flex-wrap items-baseline gap-1 text-violet-200">
                    <span className="text-3xl font-bold tracking-tight sm:text-4xl">R$ {plan.price}</span>
                    <span className="text-sm text-white/65">/mês</span>
                  </p>
                </div>
                <ul className="mb-7 mt-6 flex-1 space-y-3 text-sm leading-6 text-white/80">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                {plan.examplePath ? (
                  <Link to={plan.examplePath} className="mb-4 inline-flex items-center gap-1 text-sm text-violet-200 underline underline-offset-4"
                    onClick={() => trackPortfolioEvent({ eventType: "project_open", target: plan.examplePath!, location: "plan_" + plan.id })}>
                    Referência: {plan.example} <ArrowUpRight size={14} />
                  </Link>
                ) : (
                  <a href={plan.exampleUrl} target="_blank" rel="noreferrer" className="mb-4 inline-flex items-center gap-1 text-sm text-violet-200 underline underline-offset-4"
                    onClick={() => trackPortfolioEvent({ eventType: "project_open", target: "maison-boutique", location: "plan_" + plan.id })}>
                    Referência: {plan.example} <ArrowUpRight size={14} />
                  </a>
                )}
                <a href={whatsappUrl(`Olá, Luiz! Tenho interesse no plano ${plan.name} de R$ ${plan.price}/mês. Gostaria de saber mais.`)}
                  target="_blank" rel="noreferrer" data-contact-location={"plan_" + plan.id}
                  aria-label={`Escolher o plano ${plan.name} pelo WhatsApp`}
                  className={`flex min-h-12 items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${plan.id === "profissional" ? "border-violet-400 bg-violet-400 text-zinc-950 hover:bg-violet-300" : "border-white/20 text-white hover:border-violet-400 hover:bg-violet-500/10"}`}>
                  Escolher plano <ArrowUpRight size={17} />
                </a>
              </article>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-white/10 p-5 text-sm leading-7 text-white/70">
            <h3 className="font-semibold text-white">Condições da assinatura</h3>
            <p className="mt-2">Contrato inicial de 12 meses. Primeira mensalidade antes da publicação.
              Domínio registrado em nome do cliente. Alterações inclusas são limitadas e não cumulativas;
              solicitações extras são orçadas à parte. Valores promocionais limitados aos 5 primeiros clientes.</p>
            <p className="mt-2 text-xs text-white/55">As referências são exemplos de design e experiência, não uma garantia de que todos os recursos estejam disponíveis nas demonstrações.</p>
          </div>
        </div>
      </section>

      <section id="projetos" className="section-space">
        <div className="page-shell">
          <div className="section-label">01 / CASES SELECIONADOS</div>
          <div className="mt-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="section-heading max-w-4xl">
              Problemas diversos. <span className="text-violet-400">Decisões explicadas.</span>
            </h2>
            <p className="max-w-sm text-sm leading-7 text-white/60">
              Uma seleção curta de trabalhos profissionais e conceituais, com contexto, processo e limites claramente sinalizados.
            </p>
          </div>

          <div className="project-grid mt-16">
            {selectedCases.map((project) => (
              <Link
                key={project.slug}
                to={`/case/${project.slug}`}
                className="project-card group"
                onClick={() =>
                  trackPortfolioEvent({ eventType: "project_open", target: project.slug, location: "selected_cases" })
                }
              >
                <div className="project-meta">
                  <span>{project.index}</span>
                  <span>CASE STUDY</span>
                  <span>{project.eyebrow}</span>
                  {project.nda && <span>NDA / detalhes adaptados</span>}
                </div>
                <div className="project-card-body">
                  <div className="project-card-copy flex flex-col justify-between gap-10 py-3">
                    <div>
                      <h3>{project.title}</h3>
                      <p>{project.summary}</p>
                    </div>
                    <div>
                      <div className="mb-6 flex flex-wrap gap-2">
                        {project.tags.map((tag) => <span key={tag} className="mini-tag">{tag}</span>)}
                      </div>
                      <span className="project-link">{project.interactive ? "Explorar o case interativo" : "Explorar o processo"} <ArrowRight size={18} /></span>
                    </div>
                  </div>
                  <ProjectVisual kind={project.visual} compact />
                </div>
              </Link>
            ))}
          </div>

          {otherCases.length > 0 && <div className="other-projects">
            <div>
              <span className="section-label">OUTROS PROJETOS</span>
              <p>Outros recortes do meu trabalho, sem repetir a galeria principal.</p>
            </div>
            <div>
              {otherCases.map((project) => (
                <Link
                  to={`/case/${project.slug}`}
                  key={project.slug}
                  onClick={() =>
                    trackPortfolioEvent({ eventType: "project_open", target: project.slug, location: "other_cases" })
                  }
                >
                  <span>{project.index}</span>
                  <strong>{project.title}</strong>
                  <small>{project.eyebrow}</small>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>}
        </div>
      </section>

      <section id="servicos" className="local-services section-space border-y border-white/10">
        <div className="page-shell">
          <div className="section-label">02 / PARA PEQUENOS NEGÓCIOS</div>
          <div className="services-heading">
            <h2>Soluções para <span>negócios locais</span></h2>
            <p>
              Além de produtos digitais, desenvolvo soluções práticas para pequenos negócios
              venderem, atenderem e organizarem melhor seus serviços.
            </p>
          </div>

          <div className="services-grid">
            {services.map(({ icon: Icon, title, text }, index) => (
              <article className="service-card" key={title}>
                <div><span>{String(index + 1).padStart(2, "0")}</span><Icon size={22} aria-hidden="true" /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>

          <div className="services-cta">
            <div>
              <strong>Quer organizar uma ideia ou melhorar um serviço?</strong>
              <span>Podemos começar por uma conversa curta e sem linguagem técnica.</span>
            </div>
            <div>
              <a
                href={whatsappUrl("Olá, Luiz! Vi seu portfólio e gostaria de conversar sobre meu negócio.")}
                target="_blank"
                rel="noreferrer"
                className="contact-button primary"
                aria-label="Conversar sobre meu negócio pelo WhatsApp"
                onClick={() =>
                  trackPortfolioEvent({ eventType: "contact_click", target: "whatsapp", location: "services" })
                }
              >
                Conversar sobre meu negócio
                <ArrowUpRight size={18} />
              </a>
              <a
                href={bookingUrl()}
                target="_blank"
                rel="noreferrer"
                className="contact-button"
                onClick={() =>
                  trackPortfolioEvent({ eventType: "contact_click", target: "booking", location: "services" })
                }
              >
                Agendar uma conversa
                <CalendarCheck size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="experiencia" className="section-space">
        <div className="page-shell">
          <div className="section-label">03 / EXPERIÊNCIA PROFISSIONAL</div>
          <div className="experience-summary">
            <h2>Experiência acumulada em Product Design e UX/UI desde 2022</h2>
            <p>Atuação em produto financeiro mobile e produtos orientados por dados.</p>
          </div>
          <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {experience.map((item) => (
              <div key={item.company} className="experience-row">
                <span>{item.period}</span>
                <div><h3>{item.role}</h3><p>{item.company}</p></div>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-about section-space border-y border-white/10">
        <div className="page-shell home-about-grid">
          <div>
            <span className="section-label">04 / SOBRE</span>
            <h2>Produto, repertório e realidade de uso.</h2>
          </div>
          <div>
            <p>
              Sou Luiz Felipe, Product Designer da Zona Leste de São Paulo. Minha origem,
              os jogos, a cultura pop e o esporte influenciam a forma como observo sistemas,
              escuto pessoas e desenho experiências mais humanas.
            </p>
            <Link to="/sobre" className="about-more-link">
              Conhecer minha história <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section id="contato" className="section-space scroll-mt-24 pt-10">
        <div className="page-shell">
          <div className="contact-panel">
            <div className="relative z-10">
              <span className="section-label border-white/20 text-white/60">05 / CONTATO</span>
              <h2>TEM UM PROBLEMA<br />INTERESSANTE PARA<br /><span>RESOLVER?</span></h2>
              <p className="mt-6 max-w-lg text-base leading-7 text-white/75">Quer tirar uma ideia do papel ou melhorar seu negócio? Vamos conversar sem compromisso.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={whatsappUrl("Olá, Luiz! Vi seu portfólio e gostaria de conversar sobre um projeto.")}
                  target="_blank" rel="noreferrer" data-contact-location="contact_section" className="contact-button primary">
                  Falar no WhatsApp <MessageCircle size={18} aria-hidden="true" />
                </a>
                <a href="#orcamento" className="contact-button"
                  onClick={() => trackPortfolioEvent({ eventType: "cta_click", target: "quote_form", location: "contact_section" })}>
                  Solicitar orçamento <ArrowDown size={18} aria-hidden="true" />
                </a>
                <a href={bookingUrl()} target="_blank" rel="noreferrer" data-contact-location="contact_section" className="contact-button">
                  Agendar conversa <CalendarCheck size={18} aria-hidden="true" />
                </a>
                <a href={emailUrl("Contato pelo portfólio")} data-contact-location="contact_section" className="contact-button">
                  E-mail <Mail size={18} aria-hidden="true" />
                </a>
                <a href={siteConfig.social.linkedin} target="_blank" rel="noreferrer" data-contact-location="contact_section" className="contact-button">
                  LinkedIn <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <a href={siteConfig.social.instagram} target="_blank" rel="noreferrer" data-contact-location="contact_section" className="contact-button">
                  Instagram <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="contact-orbit" aria-hidden="true">
              <div className="orbit orbit-a" />
              <div className="orbit orbit-b" />
              <div className="orbit-dot" />
            </div>
          </div>
          <QuoteForm />
        </div>
      </section>
    </Layout>
  );
}
