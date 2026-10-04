import { createFileRoute } from "@tanstack/react-router";
import { listPublicModels } from "@/lib/public.functions";
import { CityAgencyPage, cityHead, type CityConfig } from "@/components/site/CityAgencyPage";
import type { PublicModel } from "@/lib/brew";

const config: CityConfig = {
  city: "Johannesburg",
  path: "/modelling-agency-johannesburg",
  title: "Modelling Agency in Johannesburg | Model Agency Johannesburg, Brew",
  description:
    "Brew is a modelling agency in Johannesburg representing women, men and new faces for campaigns, editorials, commercials and runway across Gauteng. Book Johannesburg models or apply for free.",
  region: "ZA-GP",
  lat: -26.2041,
  lng: 28.0473,
  areas: "Sandton, Rosebank, Melrose Arch, Braamfontein, Fourways, Midrand, Pretoria and wider Gauteng",
  intro:
    "Brew Model Management is a modelling agency in Johannesburg representing models for the campaigns, editorials, commercials and runway shows produced across Gauteng, from Sandton and Rosebank studios to Melrose Arch and Braamfontein locations. Our Johannesburg board covers women, men and new faces, with digitals, measurements and availability kept current.",
  blocks: [
    {
      heading: "Booking models in Johannesburg",
      body: "Johannesburg is the commercial heart of South African advertising, with productions concentrated in Sandton, Rosebank and Melrose Arch. Send your dates, location, usage and budget and we return a shortlist of Johannesburg models with rates, availability and full model packages.",
    },
    {
      heading: "Scouting new faces in Johannesburg",
      body: "We scout new faces across Johannesburg, Pretoria and wider Gauteng, including Sandton, Fourways, Midrand and Braamfontein. Applying is free: submit natural digitals, your measurements and contact details, and our team reviews every application.",
    },
    {
      heading: "Modelling jobs in Johannesburg",
      body: "Our models work on TV commercials, fashion editorials, e-commerce catalogues and runway shows across Gauteng. With boards in Accra, Cape Town and Johannesburg, we also place Johannesburg talent on productions across South Africa and international campaigns.",
    },
  ],
  faqs: [
    {
      q: "How do I join a modelling agency in Johannesburg?",
      a: "Apply online through our Become a Model form with a clear headshot, a full-length photo, your age and measurements. Applying is free and every application is reviewed by our Johannesburg scouting team.",
    },
    {
      q: "Do you charge models to join?",
      a: "No. Brew Model Management never charges an application or registration fee. Legitimate agencies earn commission from paid bookings, not from signing models.",
    },
    {
      q: "How do I book a model in Johannesburg?",
      a: "Send an enquiry through our Book a Model form with your shoot dates, location, usage and budget. We reply with a shortlist of Johannesburg models, rates and availability.",
    },
    {
      q: "Do you represent male models in Johannesburg?",
      a: "Yes. Our Johannesburg board represents women, men and new faces for fashion, commercial and editorial work.",
    },
    {
      q: "Where in Johannesburg do your models work?",
      a: "Our models work across Gauteng, including Sandton, Rosebank, Melrose Arch, Braamfontein, Fourways, Midrand and Pretoria, and travel for productions further afield.",
    },
    {
      q: "What modelling jobs are available in Johannesburg?",
      a: "Johannesburg offers TV commercials, fashion editorial, catalogue and e-commerce shoots, runway shows and brand campaigns year-round. Signed models receive castings and bookings directly from our team.",
    },
  ],
};

export const Route = createFileRoute("/modelling-agency-johannesburg")({
  loader: () => listPublicModels(),
  head: () => cityHead(config),
  component: () => <CityAgencyPage config={config} models={(Route.useLoaderData() ?? []) as PublicModel[]} />,
});
