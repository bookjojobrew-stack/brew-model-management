import { createFileRoute } from "@tanstack/react-router";
import { listPublicModels } from "@/lib/public.functions";
import { CityAgencyPage, cityHead, type CityConfig } from "@/components/site/CityAgencyPage";
import type { PublicModel } from "@/lib/brew";

const config: CityConfig = {
  city: "Cape Town",
  path: "/modelling-agency-cape-town",
  title: "Modelling Agency in Cape Town | Brew Model Management",
  description:
    "Brew is a modelling agency (modeling agency) in Cape Town representing women, men and new faces across the Western Cape. Apply for free, or book Cape Town models for your campaign.",
  region: "ZA-WC",
  lat: -33.9249,
  lng: 18.4241,
  areas: "Cape Town City Centre, Camps Bay, the V&A Waterfront, Sea Point, Woodstock, Claremont, Stellenbosch and the wider Western Cape",
  intro:
    "Brew Model Management is a modelling agency in Cape Town representing models for the campaigns, editorials, commercials and catalogue shoots produced across the Western Cape, from the V&A Waterfront and Camps Bay to Woodstock studios and Stellenbosch locations. Our Cape Town board covers women, men and new faces of every look and background, with digitals, measurements and availability kept current.",
  blocks: [
    {
      heading: "Booking models in Cape Town",
      body: "Cape Town's production season draws international brands to locations from Camps Bay beach to the city centre. Send your dates, location, usage and budget and we return a shortlist of Cape Town models with rates, availability and full model packages.",
    },
    {
      heading: "Scouting new faces in Cape Town",
      body: "We scout new faces across Cape Town and the Western Cape, including Sea Point, Claremont, Woodstock and Stellenbosch. You do not need to wait for an open call: apply any time. Applying is free. Submit natural digitals, your measurements and contact details, and our team reviews every application.",
    },
    {
      heading: "Modelling jobs in Cape Town",
      body: "Our models work on fashion editorials, e-commerce catalogues, TV commercials and runway shows across the city. With boards in Accra, Cape Town and Johannesburg, we also place Cape Town talent on productions across South Africa and international campaigns.",
    },
  ],
  faqs: [
    {
      q: "How do I join a modelling agency in Cape Town?",
      a: "Apply online through our Become a Model form with a clear headshot, a full-length photo, your age and measurements. Applying is free and every application is reviewed by our Cape Town scouting team.",
    },
    {
      q: "Do you charge models to join?",
      a: "No. For models in South Africa, Brew Model Management does not charge an application or registration fee. Legitimate agencies earn commission from paid bookings, not from signing models. Fees only apply to models applying or working in Ghana.",
    },
    {
      q: "Is Brew Model Management a legit modelling agency?",
      a: "You should always check. Ask any agency for a written agreement before you sign, know every fee in advance, and be careful with promises of guaranteed work. Brew gives every model a written agreement, and you can reach our team at info@brewmodels.com or +27 79 020 6474 before you apply.",
    },
    {
      q: "Are there open model calls in Cape Town?",
      a: "You do not have to wait for one. Brew reviews applications all year, and upcoming castings and fashion week dates are listed on our casting calendar.",
    },
    {
      q: "Do I need experience or a portfolio to apply?",
      a: "No. New faces are welcome. Natural digitals taken in daylight, with no makeup or filters, are enough to start. Applicants under 18 need a parent or guardian to give consent.",
    },
    {
      q: "How do I book a model in Cape Town?",
      a: "Send an enquiry through our Book a Model form with your shoot dates, location, usage and budget. We reply with a shortlist of Cape Town models, rates and availability.",
    },
    {
      q: "Do you represent male models in Cape Town?",
      a: "Yes. Our Cape Town board represents women, men and new faces for fashion, commercial and editorial work.",
    },
    {
      q: "Where in Cape Town do your models work?",
      a: "Our models work across the city and the Western Cape, including the City Centre, Camps Bay, the V&A Waterfront, Sea Point, Woodstock, Claremont and Stellenbosch, and travel for productions further afield.",
    },
    {
      q: "What modelling jobs are available in Cape Town?",
      a: "Cape Town offers fashion editorial, catalogue and e-commerce shoots, TV commercials, runway shows and brand campaigns, especially during the summer production season. Signed models receive castings and bookings directly from our team.",
    },
  ],
};

export const Route = createFileRoute("/modelling-agency-cape-town")({
  loader: () => listPublicModels(),
  head: () => cityHead(config),
  component: () => <CityAgencyPage config={config} models={(Route.useLoaderData() ?? []) as PublicModel[]} />,
});
