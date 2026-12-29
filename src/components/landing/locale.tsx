"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type LandingLang = "en" | "fr";

const copy = {
  en: {
    signIn: "Sign in",
    join: "Join",
    joinCreator: "Join as a creator",
    signInArrow: "Sign in →",
    eyebrow: "YAS Content",
    headlineA: "Every creator post,",
    headlineB: "tracked to the sale.",
    sub: "YAS Content links each creator's code and /r/ link to real sales, so brands, YAS and creators see exactly what a campaign earned.",
    deskEyebrow: "The desk",
    deskTitle: "Four records. One campaign.",
    deskLead: "A brand deal, a master code, a creator code, and the proof that the post ran.",
    records: [
      { n: "01", title: "Brand deal and master code", body: "The percent-of-sales agreement, the brief, and one master discount code." },
      { n: "02", title: "Child code and /r/ link", body: "Each approved creator gets a child code and a tracking link tied to the master code." },
      { n: "03", title: "Post proof", body: "The live Instagram or TikTok post, with views, saves, shares, and usage rights." },
      { n: "04", title: "Client recap", body: "A read-only recap the brand can open and print, with only the approved posts." },
    ],
    flowEyebrow: "The payout",
    flowTitle: "Brand, then YAS, then the creator.",
    flowNote: "Illustrative example of the split. Campaign rates are set on each deal.",
    flow: [
      { n: "01", title: "Brand", body: "Pays the campaign commission on attributed sales." },
      { n: "02", title: "YAS", body: "Keeps the agency share written into the deal." },
      { n: "03", title: "Creator", body: "Receives the creator share, then pending, approved, and paid." },
    ],
    codeLabel: "Example child code",
    ctaEyebrow: "YAS Marketing",
    ctaTitle: "Put the next campaign on the desk.",
    ctaBody: "Join as a creator, or sign in if YAS already sent you a campaign.",
    privacy: "Privacy",
    photoAlt: "A creator filming on a phone in a concrete loft",
    bottlesAlt: "Unlabelled glass bottles on dark stone",
    packAlt: "Hands packing a perfume bottle into a black box",
  },
  fr: {
    signIn: "Connexion",
    join: "Rejoindre",
    joinCreator: "Rejoindre comme créateur",
    signInArrow: "Connexion →",
    eyebrow: "YAS Content",
    headlineA: "Chaque publication,",
    headlineB: "suivie jusqu'à la vente.",
    sub: "YAS Content relie le code de chaque créateur et son lien /r/ aux ventes réelles, pour que la marque, YAS et le créateur voient ce que la campagne a rapporté.",
    deskEyebrow: "Le bureau",
    deskTitle: "Quatre dossiers. Une campagne.",
    deskLead: "Un contrat de marque, un code maître, un code créateur, et la preuve que la publication a eu lieu.",
    records: [
      { n: "01", title: "Contrat de marque et code maître", body: "L'entente au pourcentage des ventes, le brief, et un code de réduction maître." },
      { n: "02", title: "Code enfant et lien /r/", body: "Chaque créateur approuvé reçoit un code enfant et un lien de suivi lié au code maître." },
      { n: "03", title: "Preuve de publication", body: "La publication Instagram ou TikTok en ligne, avec vues, enregistrements, partages et droits d'usage." },
      { n: "04", title: "Récapitulatif client", body: "Un récapitulatif en lecture seule que la marque peut ouvrir et imprimer, avec seulement les publications approuvées." },
    ],
    flowEyebrow: "Le paiement",
    flowTitle: "La marque, puis YAS, puis le créateur.",
    flowNote: "Exemple illustratif du partage. Les taux sont fixés sur chaque contrat.",
    flow: [
      { n: "01", title: "Marque", body: "Paie la commission de campagne sur les ventes attribuées." },
      { n: "02", title: "YAS", body: "Conserve la part d'agence inscrite au contrat." },
      { n: "03", title: "Créateur", body: "Reçoit la part créateur, puis en attente, approuvée et payée." },
    ],
    codeLabel: "Exemple de code enfant",
    ctaEyebrow: "YAS Marketing",
    ctaTitle: "Mettre la prochaine campagne sur le bureau.",
    ctaBody: "Rejoignez comme créateur, ou connectez-vous si YAS vous a déjà envoyé une campagne.",
    privacy: "Confidentialité",
    photoAlt: "Une créatrice filme avec un téléphone dans un loft en béton",
    bottlesAlt: "Flacons en verre sans étiquette sur de la pierre sombre",
    packAlt: "Des mains placent un flacon de parfum dans une boîte noire",
  },
} as const;

type Copy = (typeof copy)[LandingLang];

const LocaleContext = createContext<{ lang: LandingLang; setLang: (lang: LandingLang) => void; t: Copy } | null>(null);

export function LandingLocale({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LandingLang>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("yas-lang");
      if (saved === "fr" || saved === "en") setLangState(saved);
    } catch {
      /* storage can be blocked */
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(() => ({
    lang,
    t: copy[lang],
    setLang(next: LandingLang) {
      setLangState(next);
      try { localStorage.setItem("yas-lang", next); } catch { /* ignore */ }
    },
  }), [lang]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLanding() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("Landing locale missing");
  return ctx;
}
