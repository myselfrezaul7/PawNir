export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface FaqSection {
  category: string;
  items: FaqItem[];
}

export const FAQ_SECTIONS: FaqSection[] = [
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
        q: "Why did Kuttawaala and Catwaala unite under PawNir?",
        a: "Combining both communities gives Bangladesh one faster, stronger network for street dogs and cats — bringing verified vets, shelters, free adoptions, rescue alerts, and care guides together on pawnir.com without splitting volunteers. Both Facebook communities remain active.",
      },
      {
        id: "ku-2",
        q: "Does PawNir sell pet food or medicine directly?",
        a: "No. PetBhai.com is our official external e-commerce partner for trusted pet food, litter, and essentials delivered across Bangladesh. PawNir links transparently to PetBhai.com and never processes retail checkout in-app.",
      },
      {
        id: "ku-3",
        q: "Do old Kuttawaala and Catwaala links still work?",
        a: "Yes. Legacy routes redirect permanently (HTTP 301) to their new homes on pawnir.com (/dogs, /cats, /vets, and /guides) so bookmarks and search results stay intact.",
      },
    ],
  },
];
