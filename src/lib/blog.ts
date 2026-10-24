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
  | "/modelling-agency-johannesburg"
  | "/casting-calendar"
  | "/become-a-scout";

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
  {
    slug: "safw-aw27-johannesburg-model-casting-guide",
    category: "Industry News",
    title: "SAFW AW27 Comes to Hyde Park Corner: What Johannesburg Models Need to Know",
    seoTitle: "SA Fashion Week AW27 Johannesburg Model Castings (21-25 Oct 2026) | Brew",
    metaDescription:
      "South African Fashion Week AW27 runs 21 to 25 October 2026 at The Forum, Hyde Park Corner. How Johannesburg models can prepare for runway castings.",
    excerpt:
      "South African Fashion Week returns to Johannesburg from 21 to 25 October 2026. Here is how to be ready when castings and fittings start.",
    date: "2026-10-05",
    readMinutes: 4,
    cta: "apply",
    related: ["what-casting-directors-look-for", "how-to-take-model-digitals-on-your-phone"],
    takeaways: [
      "SAFW AW27 runs 21 to 25 October 2026 at The Forum, Hyde Park Corner.",
      "The season follows SAFW's announced collaboration with Pierre Cardin.",
      "Have fresh digitals and a confident runway walk ready now.",
    ],
    sections: [
      {
        h: "The dates and venue",
        p: [
          [
            "South African Fashion Week has announced its AW27 Collections, taking place at The Forum, Hyde Park Corner, Johannesburg, from Tuesday 21 October to Sunday 25 October 2026. The line-up brings together established designers and a new generation showing for the first time, following SAFW's collaboration with Pierre Cardin (source: South African Fashion Week media release, September 2026).",
          ],
        ],
      },
      {
        h: "Why this season matters for models",
        p: [
          [
            "Fashion week is one of the busiest moments of the year for runway models in Johannesburg, Sandton and Rosebank. All upcoming dates are in our ",
            { text: "casting calendar", to: "/casting-calendar" },
            ". ",
            " Designers cast for shows, fittings and presentations, and many brands use the same week to book lookbook and campaign work. Being represented by a ",
            { text: "Johannesburg modelling agency", to: "/modelling-agency-johannesburg" },
            " means your card can reach casting teams directly.",
          ],
        ],
      },
      {
        h: "How to prepare",
        p: [
          [
            "Update your digitals so they show exactly how you look this month. Our guide on ",
            { text: "taking model digitals on your phone", post: "how-to-take-model-digitals-on-your-phone" },
            " covers the four shots every casting asks for. Practise your walk in the shoes you would wear on the runway, and read ",
            { text: "what casting directors look for", post: "what-casting-directors-look-for" },
            " before you go to any casting.",
          ],
        ],
      },
      {
        h: "Not signed yet?",
        p: [
          [
            "Applying to Brew is free. ",
            { text: "Submit your application", to: "/become-a-model" },
            " and our Johannesburg team will review it.",
          ],
        ],
      },
    ],
  },
  {
    slug: "accra-fashion-week-2026-casting-guide",
    category: "Industry News",
    title: "Accra Fashion Week 2026: December Dates and the Face of AFW Model Search",
    seoTitle: "Accra Fashion Week 2026 Model Castings in Ghana (15-20 Dec) | Brew",
    metaDescription:
      "Accra Fashion Week returns 15 to 20 December 2026, with the Face of Accra Fashion Week model search. How Ghana models can prepare and get noticed.",
    excerpt:
      "Accra Fashion Week returns from 15 to 20 December 2026, and the Face of Accra Fashion Week search is underway. Here is what aspiring models in Ghana should know.",
    date: "2026-10-05",
    readMinutes: 4,
    cta: "apply",
    related: ["first-test-shoot-preparation-guide", "african-models-global-fashion"],
    takeaways: [
      "Accra Fashion Week 2026 runs 15 to 20 December in Accra.",
      "Face of Accra Fashion Week looks for discipline, personality and catwalk ability.",
      "Start building clean digitals and test shots now.",
    ],
    sections: [
      {
        h: "The dates",
        p: [
          [
            "For models in Accra, Kumasi and across Ghana, this is the biggest runway casting of the year. Track it in our ",
            { text: "casting calendar", to: "/casting-calendar" },
            ". Accra Fashion Week has confirmed its return for 15 to 20 December 2026, with runway shows and designer showcases in the heart of Accra. Designer applications have been announced through the official Accra Fashion Week website (source: Fashion GHANA, March and July 2026).",
          ],
        ],
      },
      {
        h: "The Face of Accra Fashion Week",
        p: [
          [
            "Alongside the shows, the Face of Accra Fashion Week competition is searching for Ghana's next runway talent. Organisers say it is about more than looks: contestants go through grooming, training, photoshoots and runway preparation before the grand finale during the week (source: Fashion GHANA, June 2026).",
          ],
        ],
      },
      {
        h: "How to get ready",
        p: [
          [
            "Casting teams want to see your natural look and how you move. Book a test shoot using our ",
            { text: "first test shoot guide", post: "first-test-shoot-preparation-guide" },
            ", and learn more about how agencies work locally on our ",
            { text: "Ghana modeling agency page", to: "/modeling-agency-ghana" },
            ".",
          ],
        ],
      },
      {
        h: "Apply to Brew in Accra",
        p: [
          [
            "Applying is free. ",
            { text: "Send us your photos", to: "/become-a-model" },
            " and our Accra team will be in touch if you are a fit.",
          ],
        ],
      },
    ],
  },
  {
    slug: "cape-town-summer-campaign-season-models",
    category: "Castings Advice",
    title: "Cape Town Castings 2026: Week of Fashion, ApaChi Fashion Week and Summer Campaigns",
    seoTitle: "Cape Town Model Castings 2026: Week of Fashion, ApaChi & Summer Shoots | Brew",
    metaDescription:
      "Cape Town modelling castings this season: Week of Fashion SS27 (12-17 Oct, Longkloof), ApaChi Fashion Week (7 Nov) and summer campaign shoots. How models can prepare.",
    excerpt:
      "Week of Fashion SS27 runs 12 to 17 October at Longkloof, ApaChi Fashion Week follows on 7 November, then summer campaign season. Here is how Cape Town models can prepare.",
    date: "2026-10-05",
    readMinutes: 4,
    cta: "apply",
    related: ["commercial-vs-high-fashion-modeling", "what-casting-directors-look-for"],
    takeaways: [
      "Week of Fashion SS27 runs 12 to 17 October 2026 at the Longkloof Precinct.",
      "ApaChi Fashion Week takes place on 7 November 2026 at Youngblood Art Gallery, Bree Street.",
      "Summer campaign season follows, with castings often at short notice.",
      "Commercial castings value energy, natural expression and reliability.",
      "Keep digitals current and your availability up to date with your agency.",
    ],
    sections: [
      {
        h: "Confirmed Cape Town dates this season",
        p: [
          [
            "Week of Fashion South Africa, which includes SA Menswear Week, the Womenswear Collections and the Global Fashion Graduate programme, shows its Spring/Summer 27 collections at the Longkloof Precinct in Cape Town from 12 to 17 October 2026, with more than 60 designers (source: Week of Fashion / SA Menswear Week). ApaChi Fashion Week 2026, \"The Vault\", follows on Saturday 7 November 2026 at Youngblood Art Gallery, 70-72 Bree Street (source: ApaChi Fashion Week ticket listing). See every date in our ",
            { text: "model casting calendar", to: "/casting-calendar" },
            ".",
          ],
        ],
      },
      {
        h: "Why Cape Town gets busy",
        p: [
          [
            "Long daylight hours, beaches and mountain backdrops make Cape Town one of the world's favourite locations for fashion, swimwear and lifestyle shoots during the Southern Hemisphere summer. Production companies cast models locally, often at short notice.",
          ],
        ],
      },
      {
        h: "What these castings look for",
        p: [
          [
            "Much of the season's work is commercial: catalogues, lifestyle campaigns and advertising. Read ",
            { text: "commercial vs high fashion modeling", post: "commercial-vs-high-fashion-modeling" },
            " to understand the difference, and prepare a relaxed, smiling set of digitals alongside your editorial shots.",
          ],
        ],
      },
      {
        h: "Be easy to book",
        p: [
          [
            "Clients choose models who respond fast and arrive on time. Keep your availability updated with your agency, and work with a ",
            { text: "Cape Town modelling agency", to: "/modelling-agency-cape-town" },
            " that knows the local production scene.",
          ],
        ],
      },
      {
        h: "Join Brew in Cape Town",
        p: [
          [
            "Applying is free. ",
            { text: "Apply now", to: "/become-a-model" },
            " or, if you are a brand planning a shoot, ",
            { text: "book a model", to: "/book" },
            ".",
          ],
        ],
      },
    ],
  },
  {
    slug: "how-to-become-a-model-in-ghana",
    category: "Modeling Tips",
    title: "How to Become a Model in Ghana: A Step by Step Guide",
    seoTitle: "How to Become a Model in Ghana (Accra Guide) | Brew Journal",
    metaDescription:
      "A practical guide to becoming a model in Ghana: requirements, digitals, finding a real modelling agency in Accra, fees and how to avoid scams.",
    excerpt:
      "From your first digitals to signing with an agency in Accra, here is what aspiring models in Ghana need to know.",
    date: "2026-10-18",
    readMinutes: 6,
    cta: "apply",
    related: ["how-to-take-model-digitals-on-your-phone", "how-to-spot-modelling-scams"],
    takeaways: [
      "Start with clean, unfiltered digitals rather than an expensive portfolio.",
      "Apply to a registered agency with a real office and a public model board.",
      "Ask for every fee and contract term in writing before you agree.",
    ],
    sections: [
      {
        h: "Do you need experience to model in Ghana?",
        p: [
          [
            "No. Most agencies in Accra scout new faces with no experience at all. What matters is your look, your confidence in front of the camera and your reliability. Our ",
            { text: "complete guide to becoming a model", to: "/how-to-become-a-model" },
            " covers height and measurement guidelines for fashion and commercial work.",
          ],
        ],
      },
      {
        h: "Step 1: Take simple digitals",
        p: [
          [
            "Agencies want to see the real you. Shoot a headshot, a profile, a full length and a smiling shot in daylight with no makeup or filters. Follow our ",
            { text: "phone digitals guide", post: "how-to-take-model-digitals-on-your-phone" },
            " for the exact setup.",
          ],
        ],
      },
      {
        h: "Step 2: Choose a real modelling agency in Accra",
        p: [
          [
            "Look for an agency with a published model board, real client work and clear contact details. You can see ours on the ",
            { text: "Brew Models board", to: "/models" },
            " and in ",
            { text: "our work", to: "/work" },
            ". Read more about how we work locally on our ",
            { text: "modelling agency Ghana page", to: "/modeling-agency-ghana" },
            ".",
          ],
        ],
      },
      {
        h: "Step 3: Understand fees before you sign",
        p: [
          [
            "Brew Model Management charges a joining fee only for models applying in Ghana or working in Ghana, which is explained on our ",
            { text: "Ghana page", to: "/modeling-agency-ghana" },
            ". Models applying from outside Ghana pay no fees. Whatever agency you choose, ask for the fee and what it covers in writing.",
          ],
        ],
      },
      {
        h: "Step 4: Watch for castings",
        p: [
          [
            "Once signed, your agency will put you forward for castings. Keep an eye on our ",
            { text: "casting calendar", to: "/casting-calendar" },
            " and read ",
            { text: "what casting directors look for", post: "what-casting-directors-look-for" },
            ".",
          ],
        ],
      },
      {
        h: "Ready to apply?",
        p: [[{ text: "Send your application", to: "/become-a-model" }, " with your digitals and our scouting team will review it."]],
      },
    ],
  },
  {
    slug: "how-to-spot-modelling-scams",
    category: "Modeling Tips",
    title: "How to Spot Modelling Scams and Fake Agencies",
    seoTitle: "How to Spot Modelling Scams and Fake Agencies in Africa | Brew Journal",
    metaDescription:
      "Learn the warning signs of fake modelling agencies in Ghana and South Africa: pressure to pay, no model board, no contract and private meeting requests.",
    excerpt:
      "Most aspiring models meet a fake scout at some point. These warning signs help you protect yourself.",
    date: "2026-10-18",
    readMinutes: 5,
    cta: "apply",
    related: ["how-to-become-a-model-in-ghana", "first-test-shoot-preparation-guide"],
    takeaways: [
      "A real agency shows its models, its clients and its address publicly.",
      "Never pay on the spot or under pressure.",
      "Always bring someone you trust to a first meeting or shoot.",
    ],
    sections: [
      {
        h: "Warning sign 1: Pressure to pay immediately",
        p: [["Be wary of anyone who demands money on the spot, or insists you buy an expensive photo package before they have even reviewed your digitals. A professional agency explains any costs clearly and in writing and gives you time to decide."]],
      },
      {
        h: "Warning sign 2: No model board or client work",
        p: [
          [
            "Legitimate agencies publish the models they represent and the brands they work with. Check for a live ",
            { text: "model board", to: "/models" },
            " and a ",
            { text: "portfolio of client work", to: "/work" },
            ".",
          ],
        ],
      },
      {
        h: "Warning sign 3: Private messages only",
        p: [["Scammers often use personal social media accounts, refuse to share an office address and ask to meet in private places. Real scouts are happy to connect you with the agency's official email and phone line."]],
      },
      {
        h: "Warning sign 4: No written contract",
        p: [["Never agree to representation without a contract that states the commission, the duration and how you can leave. Read it fully before signing."]],
      },
      {
        h: "Applying safely with Brew",
        p: [
          [
            "You can apply directly through our ",
            { text: "official application page", to: "/become-a-model" },
            " or ",
            { text: "contact our team", to: "/contact" },
            " to confirm anyone claiming to scout for us. Want to scout yourself? ",
            { text: "Become a model scout", to: "/become-a-scout" },
            ".",
          ],
        ],
      },
    ],
  },
  {
    slug: "what-to-bring-to-a-model-casting",
    category: "Castings Advice",
    title: "What to Bring to a Model Casting: The Essential Checklist",
    seoTitle: "What to Bring to a Model Casting (Checklist) | Brew Journal",
    metaDescription:
      "A model casting checklist: what to wear, what to bring in your bag and how to prepare for castings in Accra, Cape Town and Johannesburg.",
    excerpt: "Arrive prepared and calm. Here is exactly what to pack and wear for your next casting.",
    date: "2026-10-18",
    readMinutes: 4,
    cta: "apply",
    related: ["what-casting-directors-look-for", "first-test-shoot-preparation-guide"],
    takeaways: [
      "Wear fitted black basics and simple shoes, plus heels for women if requested.",
      "Bring your comp card, a charged phone with your portfolio and ID.",
      "Arrive early, with clean skin and natural hair.",
    ],
    sections: [
      {
        h: "What to wear",
        p: [["Fitted black or neutral basics show your shape clearly. Women should bring heels in case they are asked to walk; men should wear clean, plain shoes. Avoid big logos, heavy makeup and styled hair unless the brief asks for it."]],
      },
      {
        h: "What to pack",
        p: [["Bring your comp card or digitals, a charged phone with your portfolio, ID, water, a snack, a hair tie, a neutral swimsuit if the brief mentions swim or lingerie, and the casting details from your agent."]],
      },
      {
        h: "How to behave in the room",
        p: [
          [
            "Be on time, polite and relaxed. Listen to direction and keep your walk natural. Our article on ",
            { text: "what casting directors look for", post: "what-casting-directors-look-for" },
            " explains what happens behind the table.",
          ],
        ],
      },
      {
        h: "Find your next casting",
        p: [
          [
            "Browse upcoming shows on the ",
            { text: "casting calendar", to: "/casting-calendar" },
            ", or ",
            { text: "apply to join Brew", to: "/become-a-model" },
            " to be put forward for castings.",
          ],
        ],
      },
    ],
  },
  {
    slug: "how-to-book-a-model-for-your-brand",
    category: "Industry News",
    title: "How to Book a Model for Your Brand Campaign in Ghana and South Africa",
    seoTitle: "How to Book a Model for a Campaign in Ghana & South Africa | Brew Journal",
    metaDescription:
      "A brand guide to booking models in Accra, Cape Town and Johannesburg: writing a brief, usage rights, budgets, castings and working with an agency.",
    excerpt: "Planning a shoot? Here is how brands book the right model quickly and without surprises.",
    date: "2026-10-18",
    readMinutes: 5,
    cta: "book",
    related: ["commercial-vs-high-fashion-modeling", "cape-town-summer-campaign-season-models"],
    takeaways: [
      "Send a clear brief: dates, location, look, usage and budget.",
      "Usage rights affect the fee as much as the shoot day itself.",
      "Book early in peak seasons to secure your first choice.",
    ],
    sections: [
      {
        h: "Start with a clear brief",
        p: [["Tell the agency the shoot date, location, the look you want, how many models you need, how long the shoot runs and where the images will be used. A clear brief gets you accurate options and quotes faster."]],
      },
      {
        h: "Understand usage rights",
        p: [
          [
            "Fees depend on where and how long the images run: social media, print, billboards or TV. Read about the difference between ",
            { text: "commercial and high fashion work", post: "commercial-vs-high-fashion-modeling" },
            " to set the right expectations.",
          ],
        ],
      },
      {
        h: "Choose models from the board",
        p: [
          [
            "Browse our ",
            { text: "model board", to: "/models" },
            " for Accra, Cape Town and Johannesburg talent, or let us shortlist for you. See past campaigns in ",
            { text: "our work", to: "/work" },
            ".",
          ],
        ],
      },
      {
        h: "Book locally",
        p: [
          [
            "We work across the ",
            { text: "Ghana", to: "/modeling-agency-ghana" },
            ", ",
            { text: "Cape Town", to: "/modelling-agency-cape-town" },
            " and ",
            { text: "Johannesburg", to: "/modelling-agency-johannesburg" },
            " markets.",
          ],
        ],
      },
      {
        h: "Send your enquiry",
        p: [[{ text: "Book a model", to: "/book" }, " with your brief and our bookers will reply with options."]],
      },
    ],
  },
  {
    slug: "modeling-agencies-in-ghana-how-to-choose",
    category: "Modeling Tips",
    title: "Modeling Agencies in Ghana: How to Choose the Right One",
    seoTitle: "Modeling Agencies in Ghana: How to Choose One | Brew Journal",
    metaDescription:
      "Looking for a modeling agency in Ghana? Learn what a real agency looks like, which questions to ask about fees and contracts, and how to apply safely in Accra.",
    excerpt:
      "Not every modeling agency in Ghana works the same way. Here is how to compare them and what to ask before you apply.",
    date: "2026-10-24",
    readMinutes: 5,
    cta: "apply",
    related: ["how-to-spot-modelling-scams", "how-to-become-a-model-in-ghana"],
    takeaways: [
      "A real agency has a public model board, visible client work and a physical office.",
      "Ask what every fee covers and get the answer in writing.",
      "Compare two or three agencies before you decide, and never feel rushed.",
    ],
    sections: [
      {
        h: "What a real modeling agency in Ghana looks like",
        p: [
          [
            "A genuine agency represents models to paying clients. That means you can see its roster, its past campaigns and an address you can visit. You can check all three for Brew on our ",
            { text: "model board", to: "/models" },
            ", our ",
            { text: "work page", to: "/work" },
            " and our ",
            { text: "Accra agency page", to: "/modeling-agency-ghana" },
            ".",
          ],
        ],
      },
      {
        h: "Questions to ask before you apply",
        p: [
          [
            "Ask how the agency finds work for its models, who its clients are and how quickly it replies to applications. Ask whether there is any fee, what it covers and whether it is refundable. Ask for the contract before you pay or sign anything. A good agency answers these plainly.",
          ],
        ],
      },
      {
        h: "Understand how fees work",
        p: [
          [
            "Fees differ between agencies, so compare them honestly. At Brew, models applying in Ghana or working in Ghana pay a fee of GHS 600, and models applying from outside Ghana pay no fees. The details are on our ",
            { text: "Ghana page", to: "/modeling-agency-ghana" },
            ". Whatever agency you pick, make sure you know exactly what you are paying for.",
          ],
        ],
      },
      {
        h: "Check for warning signs",
        p: [
          [
            "Pressure to pay today, no visible model board and contact only through private messages are all reasons to slow down. Read our guide to ",
            { text: "spotting modelling scams", post: "how-to-spot-modelling-scams" },
            " before you send money to anyone.",
          ],
        ],
      },
      {
        h: "Prepare your application",
        p: [
          [
            "Send clear, natural photos with no filters and accurate measurements. Our ",
            { text: "phone digitals guide", post: "how-to-take-model-digitals-on-your-phone" },
            " shows the simple setup agencies prefer.",
          ],
        ],
      },
      {
        h: "Ready to apply?",
        p: [[{ text: "Apply to Brew", to: "/become-a-model" }, " and our scouting team will review your submission."]],
      },
    ],
  },
  {
    slug: "modelling-jobs-in-ghana",
    category: "Castings Advice",
    title: "Modelling Jobs in Ghana: Where the Work Comes From",
    seoTitle: "Modelling Jobs in Ghana: Types of Work and How to Get Booked | Brew Journal",
    metaDescription:
      "What modelling jobs are available in Ghana? Learn about fashion, commercial and runway work in Accra and how signed models get booked for castings.",
    excerpt:
      "Fashion, commercial, runway and e-commerce work all exist in Ghana. Here is how models get booked for them.",
    date: "2026-10-24",
    readMinutes: 5,
    cta: "apply",
    related: ["commercial-vs-high-fashion-modeling", "accra-fashion-week-2026-casting-guide"],
    takeaways: [
      "Most modelling jobs in Ghana come through agencies and their client relationships.",
      "Commercial, fashion and runway work each ask for different looks and skills.",
      "Being on time, prepared and easy to work with leads to repeat bookings.",
    ],
    sections: [
      {
        h: "Types of modelling work in Ghana",
        p: [
          [
            "Brands in Accra hire models for fashion editorials, e-commerce catalogues, commercials and runway shows. Each type suits different strengths, which we explain in our guide to ",
            { text: "commercial and high fashion modeling", post: "commercial-vs-high-fashion-modeling" },
            ".",
          ],
        ],
      },
      {
        h: "How models find work",
        p: [
          [
            "Clients usually contact an agency with a brief, and the agency puts forward suitable models. That is why signing with a real agency matters more than searching for one-off gigs online. You can see what our models have shot on the ",
            { text: "work page", to: "/work" },
            ".",
          ],
        ],
      },
      {
        h: "Castings and fashion week",
        p: [
          [
            "Seasonal events bring extra casting activity. Read our ",
            { text: "Accra fashion week casting guide", post: "accra-fashion-week-2026-casting-guide" },
            " and keep an eye on the ",
            { text: "casting calendar", to: "/casting-calendar" },
            " for upcoming dates.",
          ],
        ],
      },
      {
        h: "What gets models booked again",
        p: [
          [
            "Arrive on time, follow the brief and stay professional with the team. Clients remember reliable models. Our guide on ",
            { text: "what to bring to a casting", post: "what-to-bring-to-a-model-casting" },
            " covers the practical details.",
          ],
        ],
      },
      {
        h: "Start with an application",
        p: [[{ text: "Send your application", to: "/become-a-model" }, " with clear digitals so our team can consider you for upcoming work."]],
      },
    ],
  },
  {
    slug: "do-you-need-modelling-school-in-ghana",
    category: "Modeling Tips",
    title: "Do You Need Modelling School in Ghana?",
    seoTitle: "Do You Need Modelling School in Ghana? What Agencies Say | Brew Journal",
    metaDescription:
      "Thinking about modelling school in Ghana? Learn what agencies actually look for, when training helps and why you can apply to an agency without it.",
    excerpt:
      "Many aspiring models wonder if they must pay for modelling school first. Here is an honest look at what agencies want.",
    date: "2026-10-24",
    readMinutes: 4,
    cta: "apply",
    related: ["how-to-spot-modelling-scams", "what-casting-directors-look-for"],
    takeaways: [
      "You do not need modelling school to apply to an agency.",
      "Agencies look at your look, your photos and how you carry yourself.",
      "Be careful of anyone who says you must pay for training to be signed.",
    ],
    sections: [
      {
        h: "Is modelling school required?",
        p: [
          [
            "No. Agencies scout new faces who have never had training. What they review first are your natural photos and your measurements. Our ",
            { text: "guide to becoming a model", to: "/how-to-become-a-model" },
            " explains what to prepare.",
          ],
        ],
      },
      {
        h: "When training can help",
        p: [
          [
            "Classes in posing, walking or confidence can be useful if you want extra practice. They are optional and they do not replace a place on an agency's board. Treat them as a personal choice, not a requirement.",
          ],
        ],
      },
      {
        h: "Be careful with paid promises",
        p: [
          [
            "Be wary of anyone who guarantees representation or work if you pay for a course. Read our ",
            { text: "scam warning signs", post: "how-to-spot-modelling-scams" },
            " and ask for everything in writing.",
          ],
        ],
      },
      {
        h: "What agencies actually look for",
        p: [
          [
            "Clear photos, honest measurements and a professional attitude matter most. Read ",
            { text: "what casting directors look for", post: "what-casting-directors-look-for" },
            " to see how selections are made.",
          ],
        ],
      },
      {
        h: "Apply without any training",
        p: [[{ text: "Apply to Brew", to: "/become-a-model" }, " with simple, natural digitals. No experience or course is needed."]],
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
