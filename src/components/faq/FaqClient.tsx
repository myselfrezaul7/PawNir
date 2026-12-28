"use client";

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";

const FAQ_SECTIONS = [
  {
    category: "Emergency & Vets",
    items: [
      {
        id: "em-1",
        q: "What number should I call for an immediate animal emergency in Bangladesh?",
        a: "Dial 16358 — the official Department of Livestock Services (DLS) national toll-free veterinary helpline. You can also search PawNir's /vets directory and filter to 24/7 Emergency clinics.",
      },
      {
        id: "em-2",
        q: "Are the veterinary phone numbers on PawNir verified?",
        a: "Yes. Every clinic uses either a verified real phone number from Kuttawaala/Catwaala/community records or the official DLS helpline 16358. We never publish placeholder or sequential numbers.",
      },
    ],
  },
  {
    category: "Adoption & Foster",
    items: [
      {
        id: "ad-1",
        q: "Is adopting through PawNir free?",
        a: "Yes. Street rescue adoptions listed on PawNir are free and screened for responsible care — window netting for high-rise cats, vaccination commitment, and spay/neuter awareness.",
      },
      {
        id: "ad-2",
        q: "How do I find a temporary foster home after a rescue surgery?",
        a: "Browse /fosters to see verified foster homes and shelters with capacity, isolation readiness, and real Google Maps reviews.",
      },
    ],
  },
  {
    category: "Blood Donors",
    items: [
      {
        id: "bd-1",
        q: "Are blood donor owners' phone numbers displayed publicly?",
        a: "Never. To protect donor families from spam or harassment, /donors displays compatibility, area, and availability only. Connection requests are relayed privately via our consent flow.",
      },
      {
        id: "bd-2",
        q: "Which blood types are supported?",
        a: "Cats use Type A, Type B, and Type AB compatibility rules. Dogs use DEA 1.1- (universal donor) and DEA 1.1+ compatibility matching.",
      },
    ],
  },
  {
    category: "Kuttawaala & Catwaala Unification",
    items: [
      {
        id: "ku-1",
        q: "What happened to Kuttawaala and Catwaala?",
        a: "Both platforms have united under PawNir (pawnir.com) so rescues, 64-district vets, care guides, adoptions, and blood donors live in one fast mobile-first home. Both Facebook communities remain active.",
      },
      {
        id: "ku-2",
        q: "Does PawNir sell pet food or medicine directly?",
        a: "No. PetBhai.com is our external e-commerce partner for food and supplies — PawNir itself is strictly an animal safety, veterinary care, rescue, and community network.",
      },
    ],
  },
];

export function FaqClient() {
  return (
    <div className="space-y-8">
      {FAQ_SECTIONS.map((section) => (
        <section key={section.category} className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-tight">{section.category}</h2>
          <GlassAccordion variant="tiles">
            {section.items.map((item) => (
              <GlassAccordionItem key={item.id} value={item.id}>
                <GlassAccordionTrigger>{item.q}</GlassAccordionTrigger>
                <GlassAccordionContent>{item.a}</GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordion>
        </section>
      ))}
    </div>
  );
}
