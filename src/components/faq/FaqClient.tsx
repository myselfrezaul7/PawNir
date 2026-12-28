"use client";

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { FAQ_SECTIONS } from "@/data/faq";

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
