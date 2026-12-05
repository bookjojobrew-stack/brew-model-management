import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HREFLANG_LINKS } from "@/lib/hreflang";

const URL = "https://www.brewmodels.com/diventare-modello";
const TITLE = "Come diventare modello o modella in Italia | Brew";
const DESCRIPTION =
  "Vuoi fare il modello o la modella in Italia? Scopri cosa cercano le agenzie, come scattare le tue foto, come evitare le truffe e come candidarti a Brew Model Management.";

const CHECKLIST = [
  "Un primo piano nitido con luce naturale, senza trucco né filtri",
  "Una foto a figura intera con vestiti aderenti, in piedi e dritto/a",
  "La tua età, la tua altezza e le tue misure",
  "La tua città e un modo per contattarti",
  "Il consenso di un genitore o tutore se hai meno di 18 anni",
];

const FAQS = [
  {
    q: "Come si diventa modello o modella in Italia?",
    a: "Scatta foto semplici e naturali di te, poi candidati alle agenzie che rappresentano modelli. Invia un primo piano, una foto a figura intera e le tue misure. Non servono un book professionale né esperienza per iniziare.",
  },
  {
    q: "Serve esperienza per candidarsi?",
    a: "No. I nuovi volti sono i benvenuti. Le agenzie guardano le tue foto, le tue misure e la tua motivazione. Bastano foto naturali per cominciare.",
  },
  {
    q: "C'è un'età minima per fare il modello?",
    a: "Non esiste un'età unica. Si può iniziare da adolescenti e continuare da adulti. Se hai meno di 18 anni, un genitore o tutore deve approvare la tua candidatura. Per i minori di 16 anni in Italia è necessaria un'autorizzazione dell'autorità competente, quindi informati presso l'ispettorato del lavoro della tua zona.",
  },
  {
    q: "Devo avere un'altezza o una taglia precisa?",
    a: "Dipende dal tipo di lavoro. La sfilata spesso richiede un'altezza minima, mentre il lavoro commerciale, l'e-commerce, il beauty e il lifestyle cercano altezze, taglie ed età molto diverse. Candidati qualunque sia il tuo profilo.",
  },
  {
    q: "Devo pagare un'agenzia per essere rappresentato/a?",
    a: "Fai attenzione. Un'agenzia seria guadagna una commissione sui lavori che ti procura, non per averti firmato. Diffida di quote di iscrizione, pressioni per acquistare un servizio fotografico o un corso, promesse di lavoro garantito e agenzie che non ti danno un contratto scritto.",
  },
  {
    q: "Brew Model Management fa pagare i modelli?",
    a: "Brew non chiede quote di iscrizione ai modelli al di fuori del Ghana. Ogni modello riceve un contratto scritto prima di firmare e puoi fare le tue domande prima a info@brewmodels.com.",
  },
  {
    q: "Posso candidarmi a Brew dall'Italia?",
    a: "Sì, invia la tua candidatura con il nostro modulo Become a Model, con le tue foto e i tuoi dati. Il nostro team esamina ogni candidatura.",
  },
  {
    q: "Che foto devo inviare?",
    a: "Due foto: un primo piano frontale e una foto a figura intera. Usa la luce naturale, uno sfondo neutro, i capelli lontani dal viso e nessun filtro. Un amico con un telefono è sufficiente.",
  },
];

export const Route = createFileRoute("/diventare-modello")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "it_IT" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }, ...HREFLANG_LINKS],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              inLanguage: "it",
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.brewmodels.com/" },
                { "@type": "ListItem", position: 2, name: "Come diventare modello in Italia", item: URL },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: DiventareModelloPage,
});

function DiventareModelloPage() {
  return (
    <main lang="it" className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Per aspiranti modelli e modelle in Italia</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Come diventare modello o modella in Italia</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Brew Model Management accoglie nuovi volti di ogni profilo, età e origine. Non servono
        esperienza né book. Ecco cosa cercano le agenzie, come evitare le truffe e come candidarti.
      </p>

      <div className="mt-16 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Candidati ora
        </Link>
        <Link
          to="/how-to-become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Leggi la guida completa (in inglese)
        </Link>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Cosa serve per candidarsi</h2>
        <ul className="mt-8 grid max-w-3xl gap-3 text-sm leading-relaxed text-muted-foreground">
          {CHECKLIST.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <div className="mt-20 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Tutti i profili</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Moda, lavoro commerciale, beauty, e-commerce e lifestyle cercano persone diverse. Tutte
            le altezze, taglie, età e carnagioni possono candidarsi.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Senza esperienza</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Bastano foto naturali scattate con il telefono per iniziare. Il nostro team esamina ogni
            candidatura e ti risponde.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Riconoscere una truffa</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Non pagare mai per essere rappresentato/a, non cedere alle pressioni per comprare un
            servizio fotografico dall'agenzia e pretendi un contratto scritto prima di firmare.
          </p>
        </div>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Le domande dei nuovi modelli</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-20 flex flex-col gap-3 border-t border-border pt-12 sm:flex-row">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Candidati a Brew
        </Link>
      </div>
    </main>
  );
}
