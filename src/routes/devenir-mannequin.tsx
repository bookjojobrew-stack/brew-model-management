import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HREFLANG_LINKS } from "@/lib/hreflang";

const URL = "https://www.brewmodels.com/devenir-mannequin";
const TITLE = "Devenir mannequin en France | Brew Model Management";
const DESCRIPTION =
  "Envie de devenir mannequin en France ? Découvrez ce que cherchent les agences, comment faire vos photos, comment éviter les arnaques et comment postuler chez Brew.";

const CHECKLIST = [
  "Un portrait net pris à la lumière du jour, sans maquillage ni filtre",
  "Une photo en pied dans des vêtements ajustés, debout et droit(e)",
  "Votre âge, votre taille et vos mensurations",
  "Votre ville et un moyen de vous contacter",
  "L'accord d'un parent ou tuteur si vous avez moins de 18 ans",
];

const FAQS = [
  {
    q: "Comment devenir mannequin en France ?",
    a: "Prenez des photos simples et naturelles de vous, puis postulez auprès d'agences qui représentent des mannequins. Envoyez un portrait, une photo en pied et vos mensurations. Il n'est pas nécessaire d'avoir un book professionnel ni de l'expérience pour commencer.",
  },
  {
    q: "Faut-il de l'expérience pour postuler ?",
    a: "Non. Les nouveaux visages sont les bienvenus. Les agences regardent vos photos, vos mensurations et votre motivation. Des photos naturelles suffisent pour débuter.",
  },
  {
    q: "Y a-t-il un âge minimum pour être mannequin ?",
    a: "Il n'y a pas d'âge unique. On peut débuter adolescent et continuer à l'âge adulte. Si vous avez moins de 18 ans, un parent ou tuteur doit accepter votre candidature. Pour les enfants et les jeunes de moins de 16 ans, une autorisation officielle est nécessaire en France : renseignez-vous auprès de votre préfecture.",
  },
  {
    q: "Faut-il une taille ou une morphologie précise ?",
    a: "Cela dépend du type de travail. Le défilé demande souvent une taille minimale, tandis que le commercial, l'e-commerce, la beauté et le lifestyle recherchent des tailles, des corpulences et des âges très variés. Postulez quel que soit votre profil.",
  },
  {
    q: "Dois-je payer une agence pour être représenté(e) ?",
    a: "Méfiez-vous. Une agence sérieuse se rémunère par une commission sur les contrats qu'elle vous obtient, pas en vous faisant payer pour être signé(e). Fuyez les frais d'inscription, la pression pour acheter un shooting ou une formation, les promesses de travail garanti et les agences qui refusent de vous remettre un contrat écrit.",
  },
  {
    q: "Brew Model Management fait-elle payer les mannequins ?",
    a: "Brew ne demande pas de frais d'inscription aux mannequins en dehors du Ghana. Chaque mannequin reçoit un contrat écrit avant de signer, et vous pouvez poser vos questions avant à info@brewmodels.com.",
  },
  {
    q: "Puis-je postuler chez Brew depuis la France ?",
    a: "Oui, envoyez votre candidature avec notre formulaire Become a Model, avec vos photos et vos informations. Notre équipe étudie chaque candidature.",
  },
  {
    q: "Quelles photos dois-je envoyer ?",
    a: "Deux photos : un portrait de face et une photo en pied. Choisissez la lumière du jour, un fond uni, les cheveux dégagés du visage et aucun filtre. Un ami avec un téléphone suffit.",
  },
];

export const Route = createFileRoute("/devenir-mannequin")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_FR" },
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
              inLanguage: "fr",
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Accueil", item: "https://www.brewmodels.com/" },
                { "@type": "ListItem", position: 2, name: "Devenir mannequin en France", item: URL },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: DevenirMannequinPage,
});

function DevenirMannequinPage() {
  return (
    <main lang="fr" className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Pour les aspirants mannequins en France</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Devenir mannequin en France</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Brew Model Management accueille les nouveaux visages de tous les profils, âges et origines.
        Aucune expérience ni book n'est nécessaire. Voici ce que cherchent les agences, comment
        éviter les arnaques et comment postuler.
      </p>

      <div className="mt-16 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Postuler
        </Link>
        <Link
          to="/how-to-become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Lire le guide complet (en anglais)
        </Link>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Ce qu'il faut pour postuler</h2>
        <ul className="mt-8 grid max-w-3xl gap-3 text-sm leading-relaxed text-muted-foreground">
          {CHECKLIST.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <div className="mt-20 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Tous les profils</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            La mode, le commercial, la beauté, l'e-commerce et le lifestyle recherchent des
            personnes différentes. Toutes les tailles, corpulences, âges et teints peuvent postuler.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Sans expérience</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Des photos naturelles prises au téléphone suffisent pour commencer. Notre équipe étudie
            chaque candidature et vous répond.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Repérer une arnaque</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Ne payez jamais pour être représenté(e), ne cédez pas à la pression pour acheter un
            shooting à l'agence et exigez un contrat écrit avant de signer.
          </p>
        </div>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Les questions des nouveaux mannequins</h2>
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
          Postuler chez Brew
        </Link>
      </div>
    </main>
  );
}
