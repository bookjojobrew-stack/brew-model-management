export type BlogCategory = "Modeling Tips" | "Castings Advice" | "Industry News";

export type SitePath =
  | "/become-a-model"
  | "/book"
  | "/contact"
  | "/models"
  | "/work"
  | "/how-to-become-a-model"
  | "/modeling-agency-ghana"
  | "/modeling-agency-south-africa"
  | "/modelling-agency-cape-town"
  | "/modelling-agency-johannesburg";

/** Inline text segment: plain text, a site page link, or a link to another post. */
export type Seg = string | { text: string; to: SitePath } | { text: string; post: string };

export interface BlogSection {
  h: string;
  p: Seg[][];
}

export interface BlogPost {
  slug: string;
  category: BlogCategory;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  date: string;
  readMinutes: number;
  sections: BlogSection[];
  takeaways: string[];
  related: string[];
  cta: "apply" | "book";
}

export const BLOG_CATEGORIES: BlogCategory[] = ["Modeling Tips", "Castings Advice", "Industry News"];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-take-model-digitals-on-your-phone",
    category: "Modeling Tips",
    title: "How to Take Model Digitals on Your Phone That Get You Signed",
    seoTitle: "How to Take Model Digitals (Polaroids) on Your Phone | Brew Journal",
    metaDescription:
      "Learn how to take model digitals on your phone: lighting, outfits, angles and the exact shots agencies in Accra, Cape Town and Johannesburg ask for.",
    excerpt:
      "Agencies decide in seconds. Here is how to shoot clean, honest digitals at home with nothing but a phone and a window.",
    date: "2026-10-05",
    readMinutes: 5,
    cta: "apply",
    related: ["first-test-shoot-preparation-guide", "what-casting-directors-look-for"],
    takeaways: [
      "Shoot in soft daylight, facing a window, with no filters.",
      "Wear fitted, plain clothing so your shape is clear.",
      "Send a headshot, a profile, a full length and a smiling shot.",
    ],
    sections: [
      {
        h: "Why digitals matter more than a portfolio",
        p: [
          [
            "Digitals, sometimes called polaroids, show an agency exactly what you look like today. Scouts use them to judge your bone structure, skin, proportions and presence. A polished shoot can hide those things, which is why every application to Brew starts with simple photos. Our ",
            { text: "step-by-step guide to becoming a model", to: "/how-to-become-a-model" },
            " explains where digitals fit in the bigger picture.",
          ],
        ],
      },
      {
        h: "Set up your light",
        p: [
          [
            "Stand facing a large window in the morning or late afternoon. Avoid direct midday sun, which creates harsh shadows, and avoid overhead indoor lights, which change your skin tone. A plain white or light grey wall behind you keeps the focus on you.",
          ],
        ],
      },
      {
        h: "What to wear",
        p: [
          [
            "Women: a fitted black vest or bodysuit with skinny jeans or shorts. Men: a fitted plain T-shirt or vest with slim jeans. Keep jewellery off, hair natural and pulled back from the face for one set of shots, and makeup minimal or none.",
          ],
        ],
      },
      {
        h: "The four shots every agency asks for",
        p: [
          [
            "1. A straight-on headshot, neutral expression. 2. A side profile. 3. A full-length shot from head to toe, arms relaxed. 4. A natural smiling headshot. Ask a friend to hold the phone at chest height and use the back camera, not the selfie camera.",
          ],
          [
            "If you are applying for commercial work, add one relaxed shot that shows your personality. Read ",
            { text: "commercial vs high fashion modeling", post: "commercial-vs-high-fashion-modeling" },
            " to see which direction suits you.",
          ],
        ],
      },
      {
        h: "Common mistakes to avoid",
        p: [
          [
            "Beauty filters, heavy retouching, sunglasses, busy backgrounds and baggy clothes all make it harder for a scout to say yes. Send honest photos and let the agency see your potential.",
          ],
        ],
      },
    ],
  },
  {
    slug: "first-test-shoot-preparation-guide",
    category: "Modeling Tips",
    title: "How to Prepare for Your First Agency Test Shoot",
    seoTitle: "How to Prepare for Your First Model Test Shoot | Brew Journal",
    metaDescription:
      "Your first modeling test shoot, explained: what to bring, how to prepare your skin and hair, posing basics and how test shots build your portfolio.",
    excerpt:
      "A test shoot is where your portfolio begins. Arrive prepared and you will leave with images that start booking work.",
    date: "2026-10-03",
    readMinutes: 6,
    cta: "apply",
    related: ["how-to-take-model-digitals-on-your-phone", "commercial-vs-high-fashion-modeling"],
    takeaways: [
      "Sleep well, hydrate and arrive with clean skin and hair.",
      "Bring nude and black underwear, basics and comfortable shoes.",
      "Study poses beforehand, then listen to the photographer on set.",
    ],
    sections: [
      {
        h: "What a test shoot is for",
        p: [
          [
            "Once an agency takes you on, it arranges test shoots with photographers, stylists and makeup artists to build your book. These images show clients how you move and photograph. Many of the profiles in our ",
            { text: "model directory", to: "/models" },
            " began with exactly this kind of shoot.",
          ],
        ],
      },
      {
        h: "The days before",
        p: [
          [
            "Drink plenty of water, sleep properly and avoid trying new skincare products or haircuts that could react badly. Keep nails clean and neutral. If your agency gives you a mood board, study it so you understand the story the team wants to tell.",
          ],
        ],
      },
      {
        h: "What to pack",
        p: [
          [
            "Nude and black seamless underwear, a plain white T-shirt, fitted black basics, heels or clean shoes, a hairbrush, moisturiser, water and a snack. Bring your phone charged so you can share your details and receive call times.",
          ],
        ],
      },
      {
        h: "On set",
        p: [
          [
            "Arrive at your call time, not after it. Be friendly with the whole team. Move slowly between poses so the photographer can catch each angle, and take direction calmly. Confidence grows with every frame.",
          ],
          [
            "Test shoots are also great practice for castings. Read ",
            { text: "what casting directors look for", post: "what-casting-directors-look-for" },
            " before your first audition.",
          ],
        ],
      },
    ],
  },
  {
    slug: "what-casting-directors-look-for",
    category: "Castings Advice",
    title: "What Casting Directors Look For in Accra, Cape Town and Johannesburg",
    seoTitle: "What Casting Directors Look For in Models | Castings Advice | Brew",
    metaDescription:
      "Casting tips for models in Ghana and South Africa: what to bring, how to walk in, how to present your book and what casting directors really notice.",
    excerpt:
      "Castings are short. Here is what happens in the room and how to leave a lasting impression in under two minutes.",
    date: "2026-10-01",
    readMinutes: 6,
    cta: "apply",
    related: ["commercial-vs-high-fashion-modeling", "first-test-shoot-preparation-guide"],
    takeaways: [
      "Be on time, polished and dressed in simple fitted clothing.",
      "Bring your book or comp card and know your measurements.",
      "Be professional, warm and easy to direct.",
    ],
    sections: [
      {
        h: "Professionalism first",
        p: [
          [
            "Casting directors see many models in a day. Arriving on time, prepared and friendly already puts you ahead. Read the brief your agency sends and follow it exactly, including what to wear.",
          ],
        ],
      },
      {
        h: "The right look for the job",
        p: [
          [
            "Clients cast for a specific story. Sometimes you are not chosen simply because the brief calls for a different look, and that is normal. In ",
            { text: "Accra", to: "/modeling-agency-ghana" },
            ", ",
            { text: "Cape Town", to: "/modelling-agency-cape-town" },
            " and ",
            { text: "Johannesburg", to: "/modelling-agency-johannesburg" },
            " the mix of campaign, editorial and commercial work means every face has a place.",
          ],
        ],
      },
      {
        h: "What to bring",
        p: [
          [
            "Your book or tablet portfolio, a printed comp card if you have one, heels or flat shoes depending on the brief, and a simple outfit change. Know your height, measurements and shoe size without checking.",
          ],
        ],
      },
      {
        h: "In the room",
        p: [
          [
            "Introduce yourself clearly with your name and agency. Walk naturally, hold eye contact with the camera and take direction without hesitating. Thank the team as you leave. If you do not hear back, move on to the next casting with the same energy.",
          ],
        ],
      },
    ],
  },
  {
    slug: "commercial-vs-high-fashion-modeling",
    category: "Castings Advice",
    title: "Commercial vs High Fashion Modeling: Which Path Is Right for You?",
    seoTitle: "Commercial vs High Fashion Modeling Explained | Brew Journal",
    metaDescription:
      "The difference between commercial and high fashion modeling, the jobs each involves and how models in Ghana and South Africa can work in both markets.",
    excerpt:
      "Editorial, runway, campaigns, catalogue and commercials each ask for something different. Here is how to find your lane.",
    date: "2026-09-28",
    readMinutes: 5,
    cta: "apply",
    related: ["what-casting-directors-look-for", "african-models-global-fashion"],
    takeaways: [
      "High fashion focuses on editorial, runway and luxury campaigns.",
      "Commercial work covers advertising, lifestyle, catalogue and TV.",
      "Your agency helps you balance both as your career grows.",
    ],
    sections: [
      {
        h: "High fashion",
        p: [
          [
            "High fashion includes magazine editorials, runway shows and luxury campaigns. Clients often look for striking, distinctive faces and specific height and measurement ranges. See examples in ",
            { text: "our work", to: "/work" },
            ".",
          ],
        ],
      },
      {
        h: "Commercial",
        p: [
          [
            "Commercial modeling covers advertising for everyday brands, lifestyle shoots, e-commerce and TV commercials. It welcomes a wider range of ages, heights and looks, and personality and a natural smile matter a lot.",
          ],
        ],
      },
      {
        h: "Can you do both?",
        p: [
          [
            "Yes. Many models move between the two. A good agency shapes your portfolio so clients in both markets understand what you offer. Start with strong ",
            { text: "phone digitals", post: "how-to-take-model-digitals-on-your-phone" },
            " and let the agency guide your direction.",
          ],
        ],
      },
    ],
  },
  {
    slug: "african-models-global-fashion",
    category: "Industry News",
    title: "African Models and the Global Fashion Stage",
    seoTitle: "African Models in Global Fashion: Industry Outlook | Brew Journal",
    metaDescription:
      "How models from Ghana and South Africa are building international careers, why African creative scenes are gaining attention and what it means for new faces.",
    excerpt:
      "African talent, designers and creative teams are increasingly visible worldwide. Here is what that shift means for new models.",
    date: "2026-09-25",
    readMinutes: 4,
    cta: "book",
    related: ["commercial-vs-high-fashion-modeling", "what-casting-directors-look-for"],
    takeaways: [
      "African creative scenes are drawing wider international attention.",
      "Strong local portfolios open doors to international placements.",
      "Brands booking in Africa benefit from local agencies who know the talent.",
    ],
    sections: [
      {
        h: "A growing creative scene",
        p: [
          [
            "Fashion weeks, independent designers and creative studios across West and Southern Africa have helped put African talent in front of global audiences. For models, this means more home-grown campaigns and editorials to build a portfolio before working abroad.",
          ],
        ],
      },
      {
        h: "From local board to international work",
        p: [
          [
            "International agencies often discover talent through a mother agency that has already developed the model's book and experience. Brew represents models from ",
            { text: "Ghana", to: "/modeling-agency-ghana" },
            " and ",
            { text: "South Africa", to: "/modeling-agency-south-africa" },
            ", building portfolios that travel.",
          ],
        ],
      },
      {
        h: "What it means for brands",
        p: [
          [
            "Brands and production companies shooting in Accra, Cape Town or Johannesburg get the best results with a local agency that knows its models, rates and logistics. Browse the ",
            { text: "Brew model directory", to: "/models" },
            " or send a brief through ",
            { text: "Book a Model", to: "/book" },
            ".",
          ],
        ],
      },
    ],
  },
];

export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);

export const formatPostDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
