"use client";
import { Box, Loading, SaveBar, Switch, useSettingsEditor } from "@/components/admin/ui";
import { TopMarqueePreview } from "@/components/admin/Previews";
import { I } from "@/components/icons";

export default function MarqueeAdmin() {
  const { data, update, save, saving, dirty } = useSettingsEditor();
  if (!data) return <div className="adm-body"><Loading rows={3} /></div>;
  const m = data.marquee;
  const setM = (patch: Partial<typeof m>) => update((d) => ({ ...d, marquee: { ...d.marquee, ...patch } }));
  const setItem = (i: number, patch: Partial<(typeof m.items)[number]>) => setM({ items: m.items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });
  const move = (i: number, d: number) => { const a = [...m.items]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setM({ items: a }); };
  const speed = m.speed < 30 ? "Slow" : m.speed < 60 ? "Medium" : "Fast";

  return (
    <>
      <div className="adm-body">
        <p className="help">The thin scrolling strip at the very top of every page. Use it for offers, new launches, open-house dates or office timings. It pauses when someone points at it.</p>
        <Box title="Preview">
          <TopMarqueePreview marquee={m} />
        </Box>
        <Box title="Settings">
          <div className="stack">
            <Switch checked={m.enabled} onChange={(v) => setM({ enabled: v })} label={m.enabled ? "Banner is on" : "Banner is off"} />
            <div className="f" style={{ maxWidth: 420 }}>
              <label htmlFor="spd" className="lbl">Scroll speed<span className="hint">{speed}</span></label>
              <input id="spd" type="range" min={10} max={100} step={5} value={m.speed} onChange={(e) => setM({ speed: Number(e.target.value) })} />
            </div>
          </div>
        </Box>
        <Box title="Messages" help="Shown one after another. Links are optional: use /new-projects, /resale, /rent, /contact, or a full web address.">
          <div className="rows">
            {m.items.map((it, i) => (
              <div className="msg-row" key={i}>
                <div className="f">
                  <label htmlFor={`mt${i}`} className="lbl">Message {i + 1}</label>
                  <input id={`mt${i}`} value={it.text} maxLength={140} onChange={(e) => setItem(i, { text: e.target.value })} placeholder="e.g. New launch in Kanakia, 2 BHK from ₹95 L" />
                </div>
                <div className="f">
                  <label htmlFor={`ml${i}`} className="lbl">Link<span className="hint">optional</span></label>
                  <input id={`ml${i}`} value={it.link || ""} onChange={(e) => setItem(i, { link: e.target.value.trim() || undefined })} placeholder="/new-projects" />
                </div>
                <div className="acts">
                  <button className="abtn icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up"><I n="up" /></button>
                  <button className="abtn icon" onClick={() => move(i, 1)} disabled={i === m.items.length - 1} aria-label="Move down" title="Move down"><I n="down" /></button>
                  <button className="abtn icon danger" onClick={() => setM({ items: m.items.filter((_, k) => k !== i) })} aria-label="Remove message" title="Remove"><I n="trash" /></button>
                </div>
              </div>
            ))}
          </div>
          <button className="abtn" style={{ marginTop: 12 }} onClick={() => setM({ items: [...m.items, { text: "" }] })}><I n="plus" /> Add message</button>
        </Box>
      </div>
      <SaveBar onSave={save} saving={saving} dirty={dirty} />
    </>
  );
}
