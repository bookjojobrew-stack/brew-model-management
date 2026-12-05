import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getSiteSettings } from "@/lib/public.functions";
import brewLogo from "@/assets/brew-logo.png.asset.json";

export function SiteFooter() {
  const { data } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => getSiteSettings(),
    staleTime: 5 * 60 * 1000,
  });
  const contact = data?.["contact"] ?? {};

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <img src={brewLogo.url} alt="Brew Model Management" className="h-16 w-auto md:h-24" />
            <p className="mt-4 max-w-sm text-sm opacity-60">
              Representing distinctive talent from Africa to the world.
            </p>
          </div>

          <div>
            <p className="brew-eyebrow opacity-50">Offices</p>
            <p className="mt-4 text-sm">{contact["accra"] ?? "Accra, Ghana"}</p>
            <p className="text-sm opacity-60">{contact["phone_gh"]}</p>
            <p className="mt-3 text-sm">{contact["capetown"] ?? "Cape Town, South Africa"}</p>
            <p className="text-sm opacity-60">{contact["phone_za"]}</p>
            <p className="mt-3 text-sm">
              {contact["johannesburg"] ?? "Johannesburg, South Africa"}
            </p>
            <p className="text-sm opacity-60">{contact["phone_za"]}</p>
          </div>

          <div>
            <p className="brew-eyebrow opacity-50">Connect</p>
            <div className="mt-4 flex flex-col gap-2 text-sm">
              {contact["email"] && (
                <a href={`mailto:${contact["email"]}`} className="hover:underline">
                  {contact["email"]}
                </a>
              )}
              {contact["instagram"] && (
                <a
                  href={contact["instagram"]}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:underline"
                >
                  Instagram @brewmodels
                </a>
              )}
              {contact["tiktok"] && (
                <a
                  href={contact["tiktok"]}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:underline"
                >
                  TikTok @brewmodels
                </a>
              )}
              {contact["youtube"] && (
                <a
                  href={contact["youtube"]}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:underline"
                >
                  YouTube {contact["youtube_handle"] ?? ""}
                </a>
              )}
              {contact["x"] && (
                <a
                  href={contact["x"]}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:underline"
                >
                  X {contact["x_handle"] ?? ""}
                </a>
              )}
              {contact["facebook"] && (
                <a
                  href={contact["facebook"]}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:underline"
                >
                  Facebook, Brew Model Management
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-paper/15 pt-8 text-xs opacity-60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Brew Model Management. All rights reserved.</p>
          <div className="flex flex-wrap gap-6">
            <Link to="/models" className="brew-eyebrow">
              Models
            </Link>
            <Link to="/work" className="brew-eyebrow">
              Our Work
            </Link>
            <Link to="/book" className="brew-eyebrow">
              Book a Model
            </Link>
            <Link to="/submit" className="brew-eyebrow">
              Submit
            </Link>
            <Link to="/become-a-scout" className="brew-eyebrow">
              Become a Scout
            </Link>
            <Link to="/modeling-agency-ghana" className="brew-eyebrow">
              Ghana
            </Link>
            <Link to="/modeling-agency-south-africa" className="brew-eyebrow">
              South Africa
            </Link>
            <Link to="/modelling-agency-cape-town" className="brew-eyebrow">
              Cape Town
            </Link>
            <Link to="/modelling-agency-johannesburg" className="brew-eyebrow">
              Johannesburg
            </Link>
            <Link to="/how-to-become-a-model" className="brew-eyebrow">
              How to Become a Model
            </Link>
                        <Link to="/become-a-model-uk" className="brew-eyebrow">
              Become a Model UK
            </Link>
            <Link to="/become-a-model-usa" className="brew-eyebrow">
              Become a Model USA
            </Link>
            <Link to="/devenir-mannequin" className="brew-eyebrow">
              Devenir mannequin
            </Link>
            <Link to="/como-ser-modelo" className="brew-eyebrow">
              Ser modelo
            </Link>
            <Link to="/diventare-modello" className="brew-eyebrow">
              Diventare modello
            </Link>
            <Link to="/blog" className="brew-eyebrow">
              Journal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
