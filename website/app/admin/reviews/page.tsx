"use client";
import { SimpleList } from "@/components/admin/SimpleList";
import { Area, Select, Text } from "@/components/admin/ui";
import type { Review } from "@/lib/types";

export default function ReviewsAdmin() {
  return (
    <SimpleList<Review>
      table="reviews"
      noun="review"
      help="Copy real reviews from your Google Business profile here (with the client's name as it appears on Google). They show on the home and About pages."
      blank={() => ({ name: "", rating: 5, text: "", source: "Google", review_date: null, published: true, sort_order: 0 })}
      title={(r) => r.name}
      render={(r, set) => (
        <div className="g3">
          <Text label="Client name" value={r.name} onChange={(v) => set({ name: v })} placeholder="e.g. Rahul M." />
          <Select label="Stars" value={String(r.rating)} onChange={(v) => set({ rating: Number(v) })} options={[["5", "★★★★★ 5"], ["4", "★★★★ 4"], ["3", "★★★ 3"]]} />
          <Text label="Date" hint="optional" type="date" value={r.review_date || ""} onChange={(v) => set({ review_date: v || null })} />
          <Area className="span-all" label="Review text" rows={3} value={r.text} onChange={(v) => set({ text: v })} />
          <Text label="Source" value={r.source} onChange={(v) => set({ source: v })} placeholder="Google" />
        </div>
      )}
    />
  );
}
