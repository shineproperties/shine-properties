"use client";
import { SimpleList } from "@/components/admin/SimpleList";
import { SingleImage, Text } from "@/components/admin/ui";
import type { Partner } from "@/lib/types";

export default function PartnersAdmin() {
  return (
    <SimpleList<Partner>
      table="partners"
      noun="partner"
      help="Builder and developer names that scroll at the bottom of every page. Add a logo for a polished look, or leave it empty to show the name in elegant text."
      blank={() => ({ name: "", logo_url: null, sort_order: 0, published: true })}
      title={(r) => r.name}
      render={(r, set) => (
        <div className="g2">
          <Text label="Builder / developer name" value={r.name} onChange={(v) => set({ name: v })} placeholder="e.g. JP Infra" />
          <SingleImage label="Logo (optional, a transparent PNG looks best)" value={r.logo_url} onChange={(v) => set({ logo_url: v || null })} folder="partners" />
        </div>
      )}
    />
  );
}
