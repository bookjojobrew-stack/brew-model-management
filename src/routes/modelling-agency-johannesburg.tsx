import { createFileRoute } from "@tanstack/react-router";
import { listPublicModels } from "@/lib/public.functions";
import { CityAgencyPage, cityHead, type CityConfig } from "@/components/site/CityAgencyPage";
import type { PublicModel } from "@/lib/brew";

const config: CityConfig = {
  city: "Johannesburg",
  path: "/modelling-agency-johannesburg",
  title: "Modelling Agency in Johannesburg | Brew Model Management",
  description:
    "Brew Model Management is a modelling agency in Johannesburg representing women, men and new faces for campaigns, editorial, commercials and runway across Gauteng. Book a model or apply for free.",
  region: "ZA-GP",
  lat: -26.2041,
  lng: 28.0473,
  intro:
    "Brew Model Management represents models in Johannesburg for the campaigns, editorials, commercials and runway shows produced across Gauteng. Our board covers women, men and new faces, with digitals, measurements and availability kept current.",
  blocks: [
    {
      heading: "Booking models in Johannesburg",
      body: "Johannesburg is the commercial heart of South African advertising. Send your dates, location, usage and budget and we return a shortlist with rates, availability and full model packages.",
    },
    {
      heading: "Scouting new faces",
      body: "We scout across Johannesburg, Pretoria and wider Gauteng. Applying is free: submit natural digitals, your measurements and contact details, and our team reviews every application.",
    },
    {
      heading: "Local and international work",
      body: "With boards in Accra, Cape Town and Johannesburg, we place Johannesburg talent on local productions and international campaigns alike.",
    },
  ],
  faqs: [
    {
      q: "How do I join a modelling agency in Johannesburg?",
      a: "Apply online through our Become a Model form with a clear headshot, a full-length photo, your age and measurements. Applying is free and every application is reviewed.",
    },
    {
      q: "Do you charge models to join?",
      a: "No. Brew Model Management never charges an application or registration fee.",
    },
    {
      q: "How do I book a model in Johannesburg?",
      a: "Send an enquiry through our Book a Model form with your shoot dates, location, usage and budget. We reply with a shortlist, rates and availability.",
    },
    {
      q: "Do you represent male models in Johannesburg?",
      a: "Yes. Our Johannesburg board represents women, men and new faces.",
    },
  ],
};

export const Route = createFileRoute("/modelling-agency-johannesburg")({
  loader: () => listPublicModels(),
  head: () => cityHead(config),
  component: () => <CityAgencyPage config={config} models={(Route.useLoaderData() ?? []) as PublicModel[]} />,
});
