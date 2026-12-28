export interface GuideChecklistItem {
  id: string;
  text: string;
  tip?: string;
}

export interface ToxicityRow {
  item: string;
  status: "safe" | "caution" | "toxic";
  note: string;
}

export interface TimelineRow {
  age: string;
  vaccine: string;
  note: string;
}

export interface GuideDetail {
  intro: string;
  takeaways: string[];
  checklistTitle?: string;
  checklist?: GuideChecklistItem[];
  toxicityTitle?: string;
  toxicity?: ToxicityRow[];
  timelineTitle?: string;
  timeline?: TimelineRow[];
  localTip: string;
}

export const GUIDE_DETAILS: Record<string, GuideDetail> = {
  "new-dog-checklist": {
    intro:
      "Bringing home a rescued Bangladeshi Deshi dog or puppy is life-changing. A calm first week built around hydration, vet checks, and gentle routines helps your new companion settle safely.",
    takeaways: [
      "Prepare a quiet, shaded corner with clean room-temperature water and washable cotton bedding before arrival.",
      "Schedule a vet checkup within 48 hours for deworming, fecal check, and vaccine planning.",
      "Keep common kitchen hazards—Paracetamol (Napa), onions, garlic, chocolate, grapes, and cooked bones—completely out of reach.",
      "Deshi dogs bond rapidly through calm voice praise and predictable outdoor potty walks.",
    ],
    checklistTitle: "Interactive First-Week Checklist",
    checklist: [
      { id: "ndc-1", text: "Set up stainless steel or ceramic water and food bowls in a calm corner", tip: "Wash bowls daily during Bangladesh's humid summer." },
      { id: "ndc-2", text: "Prepare washable bedding away from direct AC draft or damp floors" },
      { id: "ndc-3", text: "Fit a snug, comfortable nylon collar with an engraved ID or phone tag" },
      { id: "ndc-4", text: "Save the nearest 24/7 vet and DLS helpline (16358) in your phone" },
      { id: "ndc-5", text: "Schedule first vet checkup, temperature check & deworming within 48 hours" },
      { id: "ndc-6", text: "Store all medicines (especially Napa/Paracetamol & Ibuprofen) in closed cabinets" },
      { id: "ndc-7", text: "Start gentle potty-break routine right after waking, meals, and naps" },
    ],
    timelineTitle: "Bangladesh Vaccination & Deworming Timeline",
    timeline: [
      { age: "6–8 Weeks", vaccine: "Puppy Deworming + 1st DHPPiL (5-in-1 / 7-in-1)", note: "Ask your vet to weigh the puppy first for exact deworming dose." },
      { age: "10–12 Weeks", vaccine: "2nd DHPPiL Booster + Deworming", note: "Avoid street contact or unvaccinated dogs until immunity builds." },
      { age: "14–16 Weeks", vaccine: "Anti-Rabies Vaccine + Final Puppy Booster", note: "Keep the signed vaccination card for travel and boarding." },
      { age: "Annual", vaccine: "Yearly Rabies & DHPPiL Booster + Quarterly Deworming", note: "Monsoon checkup recommended for ticks and skin allergies." },
    ],
    localTip:
      "During April–September heatwaves, keep two water bowls topped up and walk puppies early morning or after sunset to avoid hot asphalt paw burns.",
  },

  "desi-dog-diet-guide": {
    intro:
      "Deshi dogs thrive on simple, fresh, unspiced Bangladeshi staples—not heavily oiled human curry or sugary biscuits. Use this quick reference to build safe, affordable meals.",
    takeaways: [
      "Plain boiled chicken, boneless fish, soft rice, sweet pumpkin (mishti kumra), and boiled egg are ideal affordable staples.",
      "Never season dog food with onion, garlic, chili, turmeric excess, or salt.",
      "Transition gradually over 7 days when introducing any new kibble or home-cooked diet.",
      "Always provide clean drinking water alongside every meal.",
    ],
    toxicityTitle: "Bangladesh Kitchen Safety Guide (Dogs)",
    toxicity: [
      { item: "Plain boiled chicken & soft rice", status: "safe", note: "Zero salt, zero oil, zero spices. Great everyday base." },
      { item: "Sweet pumpkin (Mishti kumra)", status: "safe", note: "Steamed/boiled plain; excellent fiber for loose stools." },
      { item: "Boiled egg (plain)", status: "safe", note: "Rich protein topper 2–3 times per week." },
      { item: "Boneless boiled fish", status: "safe", note: "Carefully remove ALL pin bones before serving." },
      { item: "Paracetamol (Napa) / Ibuprofen", status: "toxic", note: "Emergency! Never give human painkillers—call 16358 immediately." },
      { item: "Onions, garlic & shalots (Piyaj/Roshun)", status: "toxic", note: "Damages red blood cells even when cooked in curry." },
      { item: "Cooked chicken / fish bones", status: "toxic", note: "Splinters sharply and can pierce stomach or throat." },
      { item: "Chocolate, grapes, raisins & xylitol", status: "toxic", note: "Can cause fatal kidney failure or severe seizures." },
      { item: "Spiced human curry & excess oil", status: "caution", note: "Avoid; triggers vomiting, pancreatitis, and diarrhea." },
      { item: "Cow's milk (large amounts)", status: "caution", note: "Many adult Deshi dogs are lactose intolerant." },
    ],
    checklistTitle: "Daily Feeding Routine Checklist",
    checklist: [
      { id: "ddd-1", text: "Wash and inspect fish/chicken thoroughly for hidden splintering bones" },
      { id: "ddd-2", text: "Cook portions completely plain (separate before adding curry spices)" },
      { id: "ddd-3", text: "Feed puppies 3–4 small meals daily; adult dogs 2 meals daily" },
      { id: "ddd-4", text: "Refresh clean water bowl morning and evening" },
      { id: "ddd-5", text: "Transition any new kibble slowly over 7 days (25% → 50% → 75% → 100%)" },
    ],
    localTip:
      "Affordable street-rescue recovery meal in BD: soft khichuri made with plain rice, moong dal, boiled pumpkin, and shredded unspiced chicken.",
  },

  "emergency-vet-list": {
    intro:
      "In a street accident, poisoning, or balcony fall, the first 15 minutes save lives. Follow these immediate stabilization steps and dial Bangladesh's official helpline or a verified emergency hospital.",
    takeaways: [
      "Dial the official DLS toll-free veterinary helpline 16358 anywhere in Bangladesh for rapid district vet guidance.",
      "Never give human painkillers such as Paracetamol (Napa), Ace, or Aspirin—even half a tablet can be fatal to cats and dogs.",
      "Major verified teaching hospitals include CVASU (Chattogram & Purbachal), BAU (Mymensingh), SAU (Dhaka & Sylhet), HSTU (Dinajpur), RU, and PSTU.",
      "Open /vets and toggle '24/7 Emergency Only' or tap 'Near Me' to locate the closest hospital.",
    ],
    checklistTitle: "Street Rescue First-Aid Steps",
    checklist: [
      { id: "evl-1", text: "Move the animal safely off moving traffic using a thick towel, bedsheet, or cardboard" },
      { id: "evl-2", text: "Protect yourself from fear-bites—scared injured animals may snap reflexively" },
      { id: "evl-3", text: "Apply gentle direct pressure with clean cloth for active bleeding; avoid tight tourniquets" },
      { id: "evl-4", text: "Do NOT force-feed water or give Napa / Paracetamol / human painkillers" },
      { id: "evl-5", text: "Call DLS 16358 or the nearest 24/7 vet before starting transport so the team is ready" },
      { id: "evl-6", text: "Keep injured cats/puppies inside a ventilated box or carrier to prevent escape in transit" },
    ],
    toxicityTitle: "Most Common Acute Emergencies in BD",
    toxicity: [
      { item: "Napa / Paracetamol ingestion", status: "toxic", note: "Especially fatal to cats. Rush to a vet immediately." },
      { item: "High-rise balcony fall (cats)", status: "toxic", note: "Check breathing, keep warm on a flat board, get X-rays." },
      { item: "Heatstroke (heavy panting/collapse)", status: "caution", note: "Move to shade, wet paws/belly with cool (not ice) water, rush to vet." },
      { item: "Rat poison / street bait", status: "toxic", note: "Bring packaging photo to vet; urgent Vitamin K1 / care required." },
    ],
    localTip:
      "Save a small folded towel, slip leash, and disposable gloves under your motorbike seat or car trunk if you commute in Dhaka—you can stabilize an injured stray in seconds.",
  },

  "new-kitten-checklist": {
    intro:
      "High-rise balcony falls and improper milk feeding are the two biggest preventable emergencies for kittens in Dhaka and Chattogram. Complete this checklist before bringing a kitten home.",
    takeaways: [
      "Net EVERY balcony and sliding window before bringing a rescued cat or kitten home.",
      "Use proper Kitten Milk Replacer (KMR) for orphan neonates—never regular cow's milk.",
      "Place litter trays well away from food and water bowls in a quiet spot.",
      "Schedule deworming, Tricat (FVRCP), rabies vaccination, and spay/neuter around 5–6 months.",
    ],
    checklistTitle: "Interactive New Kitten Readiness Checklist",
    checklist: [
      { id: "nkc-1", text: "Install strong mesh netting on ALL windows and balconies", tip: "#1 preventable fatal accident for Dhaka cats." },
      { id: "nkc-2", text: "Set up a low-sided litter box with dust-free litter away from food bowls" },
      { id: "nkc-3", text: "Provide fresh water in a wide ceramic/steel bowl (whisker-friendly)" },
      { id: "nkc-4", text: "Stock age-appropriate wet kitten food or KMR (zero cow's milk)" },
      { id: "nkc-5", text: "Keep orphaned neonates (<4 weeks) warm with a wrapped warm-water bottle" },
      { id: "nkc-6", text: "Remove toxic plants (lilies), yarn/string, rubber bands & exposed wires" },
      { id: "nkc-7", text: "Book vet checkup for ear mites, deworming & Tricat vaccine schedule" },
    ],
    timelineTitle: "Feline Vaccination & Care Timeline (Bangladesh)",
    timeline: [
      { age: "6–8 Weeks", vaccine: "Vet Exam + Gentle Deworming", note: "Confirm age/weight and check for fleas, ear mites, or URI." },
      { age: "8–9 Weeks", vaccine: "1st Tricat (FVRCP) Vaccine", note: "Core protection against feline panleukopenia and respiratory viruses." },
      { age: "12 Weeks", vaccine: "2nd Tricat Booster", note: "Required booster to lock in full immunity." },
      { age: "14–16 Weeks", vaccine: "Anti-Rabies Vaccine", note: "Recommended for all indoor/outdoor cats in Bangladesh." },
      { age: "5–6 Months", vaccine: "Spay / Neuter Consultation", note: "Prevents spraying, roaming, and lethal infections." },
    ],
    localTip:
      "Even calm 'indoor-only' cats dart at birds from 5th-floor balconies. Strong green garden or steel wire mesh netting costs very little and saves countless lives.",
  },

  "cat-nutrition-guide": {
    intro:
      "Cats are strict obligate carnivores requiring taurine, animal protein, and high moisture. Use this guide to avoid dangerous Bangladeshi household foods and keep kidneys healthy.",
    takeaways: [
      "Prioritize moisture-rich animal protein (plain boiled boneless fish/chicken or trusted complete cat food).",
      "Cow's milk causes severe diarrhea and dehydration in most cats—always choose KMR for orphans and fresh water for adults.",
      "Paracetamol (Napa) is fatally toxic to cats in tiny doses; never attempt home human medication.",
      "Place water bowls separately from litter boxes and food plates to encourage drinking.",
    ],
    toxicityTitle: "Safe vs. Toxic Guide for Cats",
    toxicity: [
      { item: "Plain boiled boneless chicken", status: "safe", note: "No salt, onion, oil, or masala. Great for recovery." },
      { item: "Complete wet cat food", status: "safe", note: "Supports hydration and contains essential taurine." },
      { item: "Kitten Milk Replacer (KMR)", status: "safe", note: "Safe exclusively for unweaned orphan kittens." },
      { item: "Plain boiled boneless fish (occasional)", status: "caution", note: "Zero pin bones; avoid feeding 100% fish exclusively long-term." },
      { item: "Paracetamol (Napa / Ace)", status: "toxic", note: "FATALLY TOXIC! Even a small crumb can shut down liver/oxygenation." },
      { item: "Cow's milk & sweetened condensed milk", status: "toxic", note: "Causes painful diarrhea and severe dehydration." },
      { item: "Onions, garlic & curry masala", status: "toxic", note: "Triggers hemolytic anemia even in tiny amounts." },
      { item: "Lily plants, grapes & chocolate", status: "toxic", note: "Even lily pollen licked off fur can cause acute kidney failure." },
    ],
    checklistTitle: "Healthy Cat Hydration & Feeding Checklist",
    checklist: [
      { id: "cng-1", text: "Provide fresh clean water in a wide shallow bowl away from the litter box" },
      { id: "cng-2", text: "Serve wet food or add a spoon of warm water to boost moisture intake" },
      { id: "cng-3", text: "Double-check all boiled fish/chicken for sharp tiny bones" },
      { id: "cng-4", text: "Keep kitchen curry plates covered after dinner" },
      { id: "cng-5", text: "Weigh indoor cats monthly to catch sudden weight loss early" },
    ],
    localTip:
      "Most Dhaka/Chattogram cats under-drink from plastic bowls. Switching to a wide stainless steel or ceramic bowl far from the litter tray often doubles water intake.",
  },

  "local-vet-directory": {
    intro:
      "PawNir merges Kuttawaala's and Catwaala's verified directories into 145 unique clinics covering all 64 districts and 8 divisions—using verified clinic numbers or the official DLS helpline 16358.",
    takeaways: [
      "Zero fake or sequential placeholder phone numbers—every listing is verified or linked to official DLS helpline 16358.",
      "Use 'Near Me' on /vets to sort clinics by distance from your phone's GPS.",
      "Tap the Heart icon on any clinic to pin it inside your Dashboard Favorites for 1-tap emergency dialing.",
      "Always call ahead for after-hours trauma or surgery so the vet team can prepare.",
    ],
    checklistTitle: "Before Your Vet Visit Checklist",
    checklist: [
      { id: "lvd-1", text: "Bring vaccination card, previous prescriptions, and current medicine names" },
      { id: "lvd-2", text: "Use a sturdy ventilated carrier for cats (reduces street traffic panic)" },
      { id: "lvd-3", text: "Note when symptoms started (vomiting, appetite, stool, urination)" },
      { id: "lvd-4", text: "Record a short phone clip of limping or coughing if it stops at the clinic" },
      { id: "lvd-5", text: "Ask for a written fee estimate and follow-up date before leaving" },
    ],
    localTip:
      "Outside Dhaka and Chattogram, government district veterinary hospitals and university teaching clinics (BAU, CVASU, SAU, HSTU, RU, PSTU) offer the most reliable diagnostics.",
  },
};

export const GUIDE_BODY: Record<string, string[]> = Object.fromEntries(
  Object.entries(GUIDE_DETAILS).map(([slug, detail]) => [slug, detail.takeaways]),
);
