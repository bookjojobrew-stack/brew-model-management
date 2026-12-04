import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HREFLANG_LINKS } from "@/lib/hreflang";

const URL = "https://www.brewmodels.com/como-ser-modelo";
const TITLE = "Cómo ser modelo en España | Brew Model Management";
const DESCRIPTION =
  "¿Quieres ser modelo en España? Descubre qué buscan las agencias, cómo hacer tus fotos, cómo evitar estafas y cómo enviar tu solicitud a Brew Model Management.";

const CHECKLIST = [
  "Un retrato nítido con luz natural, sin maquillaje ni filtros",
  "Una foto de cuerpo entero con ropa ajustada, de pie y recto",
  "Tu edad, tu altura y tus medidas",
  "Tu ciudad y una forma de contactarte",
  "El permiso de un padre, madre o tutor si tienes menos de 18 años",
];

const FAQS = [
  {
    q: "¿Cómo puedo ser modelo en España?",
    a: "Haz fotos sencillas y naturales de ti y envía tu solicitud a agencias que representen modelos. Manda un retrato, una foto de cuerpo entero y tus medidas. No necesitas un book profesional ni experiencia para empezar.",
  },
  {
    q: "¿Necesito experiencia para enviar mi solicitud?",
    a: "No. Las caras nuevas son bienvenidas. Las agencias se fijan en tus fotos, tus medidas y tu actitud. Con fotos naturales es suficiente para empezar.",
  },
  {
    q: "¿Hay una edad mínima para ser modelo?",
    a: "No hay una edad única. Se puede empezar de adolescente y seguir de adulto. Si tienes menos de 18 años, un padre, madre o tutor debe aceptar tu solicitud. Para menores de 16 años se necesita una autorización de la autoridad laboral en España, así que infórmate en tu comunidad autónoma.",
  },
  {
    q: "¿Tengo que tener una altura o talla concretas?",
    a: "Depende del tipo de trabajo. La pasarela suele pedir una altura mínima, mientras que el trabajo comercial, el e-commerce, la belleza y el lifestyle buscan alturas, tallas y edades muy variadas. Envía tu solicitud sea cual sea tu perfil.",
  },
  {
    q: "¿Debo pagar a una agencia para que me represente?",
    a: "Ten cuidado. Una agencia seria gana una comisión de los trabajos que te consigue, no por firmarte. Desconfía de las cuotas de inscripción, de la presión para comprar un book o un curso, de las promesas de trabajo garantizado y de las agencias que no te dan un contrato por escrito.",
  },
  {
    q: "¿Brew Model Management cobra a los modelos?",
    a: "Brew no cobra cuota de inscripción a los modelos fuera de Ghana. Cada modelo recibe un contrato por escrito antes de firmar, y puedes hacer tus preguntas antes en info@brewmodels.com.",
  },
  {
    q: "¿Puedo enviar mi solicitud a Brew desde España?",
    a: "Sí, envía tu solicitud con nuestro formulario Become a Model, con tus fotos y tus datos. Nuestro equipo revisa todas las solicitudes.",
  },
  {
    q: "¿Qué fotos tengo que enviar?",
    a: "Dos fotos: un retrato de frente y una foto de cuerpo entero. Usa luz natural, un fondo liso, el pelo apartado de la cara y ningún filtro. Un amigo con un móvil es suficiente.",
  },
];

export const Route = createFileRoute("/como-ser-modelo")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_ES" },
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
              inLanguage: "es",
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: "https://www.brewmodels.com/" },
                { "@type": "ListItem", position: 2, name: "Cómo ser modelo en España", item: URL },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: ComoSerModeloPage,
});

function ComoSerModeloPage() {
  return (
    <main lang="es" className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Para aspirantes a modelo en España</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Cómo ser modelo en España</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Brew Model Management da la bienvenida a caras nuevas de todos los perfiles, edades y
        orígenes. No necesitas experiencia ni book. Aquí tienes lo que buscan las agencias, cómo
        evitar estafas y cómo enviar tu solicitud.
      </p>

      <div className="mt-16 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Enviar solicitud
        </Link>
        <Link
          to="/how-to-become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Leer la guía completa (en inglés)
        </Link>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Qué necesitas para enviar tu solicitud</h2>
        <ul className="mt-8 grid max-w-3xl gap-3 text-sm leading-relaxed text-muted-foreground">
          {CHECKLIST.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <div className="mt-20 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Todos los perfiles</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            La moda, el trabajo comercial, la belleza, el e-commerce y el lifestyle necesitan
            personas distintas. Todas las alturas, tallas, edades y tonos de piel pueden enviar su
            solicitud.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Sin experiencia</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Unas fotos naturales hechas con el móvil bastan para empezar. Nuestro equipo revisa cada
            solicitud y te responde.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Cómo detectar una estafa</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            No pagues nunca por que te representen, no cedas a la presión para comprar una sesión a
            la agencia y exige un contrato por escrito antes de firmar.
          </p>
        </div>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Preguntas de nuevos modelos</h2>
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
          Enviar solicitud a Brew
        </Link>
      </div>
    </main>
  );
}
