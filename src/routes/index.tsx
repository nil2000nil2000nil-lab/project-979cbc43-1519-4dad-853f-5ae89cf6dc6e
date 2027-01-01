import { DirectionProvider } from "@radix-ui/react-direction";
import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { z } from "zod";

import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/roza/Header";
import { Hero } from "@/roza/Hero";
import { LookPanel, Looks } from "@/roza/Looks";
import { ContactButton, Overlays } from "@/roza/Overlays";
import { Campaign, Categories, Intro, Men, NewIn, Women } from "@/roza/Sections";
import {
  Accessories,
  Collection,
  Experience,
  Footer,
  Newsletter,
  Offers,
  Story,
} from "@/roza/Shop";
import { StoreProvider, useLang } from "@/roza/store";
import { TryOn } from "@/roza/TryOn";

const text = z.string().optional().catch(undefined);
const search = z.object({
  lang: text,
  gender: text,
  cat: text,
  color: text,
  size: z.coerce.string().optional().catch(undefined),
  sort: text,
});

const META = {
  fa: {
    title: "رزا | پوشاک زنانه و مردانه، ست کامل پاییز و زمستان",
    desc: "پالتو، مانتو، کت و شلوار و اکسسوری رزا را در ست‌های کامل و هماهنگ ببینید و با پرو آنلاین روی مدل امتحان کنید.",
  },
  en: {
    title: "ROZA | Women’s and men’s fashion, complete autumn and winter looks",
    desc: "See ROZA overcoats, manteaus, suits and accessories as complete coordinated looks, and preview them on a model with virtual try-on.",
  },
};

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: search,
  head: ({ match }) => {
    const m = match.search.lang === "en" ? META.en : META.fa;
    return {
      meta: [
        { title: m.title },
        { name: "description", content: m.desc },
        { property: "og:title", content: m.title },
        { property: "og:description", content: m.desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Index,
});

function Index() {
  const { dir, t } = useLang();
  return (
    <DirectionProvider dir={dir}>
      <StoreProvider>
        <a
          href="#main"
          className="sr-only z-50 bg-ember px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
        >
          {t("رفتن به محتوا", "Skip to content")}
        </a>
        <Header />
        {/* Each Suspense boundary hydrates as its own task, so phones stay responsive while loading. */}
        <main id="main">
          <Hero />
          <Suspense>
            <Intro />
          </Suspense>
          <Suspense>
            <Women />
          </Suspense>
          <Suspense>
            <Men />
          </Suspense>
          <Suspense>
            <Categories />
          </Suspense>
          <Suspense>
            <NewIn />
          </Suspense>
          <Suspense>
            <Campaign />
          </Suspense>
          <Suspense>
            <Looks />
          </Suspense>
          <Suspense>
            <TryOn />
          </Suspense>
          <Suspense>
            <Collection />
          </Suspense>
          <Suspense>
            <Accessories />
          </Suspense>
          <Suspense>
            <Offers />
          </Suspense>
          <Suspense>
            <Experience />
          </Suspense>
          <Suspense>
            <Story />
          </Suspense>
          <Suspense>
            <Newsletter />
          </Suspense>
        </main>
        <Suspense>
          <Footer />
        </Suspense>
        <ContactButton />
        <Overlays />
        <LookPanel />
        <Toaster
          dir={dir}
          position="top-center"
          offset={76}
          mobileOffset={76}
          toastOptions={{
            style: {
              background: "var(--ember)",
              color: "var(--ivory)",
              borderColor: "var(--cocoa)",
              borderRadius: "var(--radius)",
              fontFamily: "var(--font-body)",
              fontSize: "0.9rem",
            },
          }}
        />
      </StoreProvider>
    </DirectionProvider>
  );
}
