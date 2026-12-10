"use client";
import { Area, Box, Loading, SaveBar, Select, SingleImage, Switch, Text, useSettingsEditor } from "@/components/admin/ui";

export default function PopupAdmin() {
  const { data, update, save, saving, dirty } = useSettingsEditor();
  if (!data) return <div className="adm-body"><Loading rows={3} /></div>;
  const p = data.popup;
  const setP = (patch: Partial<typeof p>) => update((d) => ({ ...d, popup: { ...d.popup, ...patch } }));
  return (
    <>
      <div className="adm-body">
        <p className="help">The welcome popup opens a few seconds after someone visits. It asks what they're looking for and sends their details to your WhatsApp. Every submission is also saved in Enquiries.</p>
        <Box title="Popup">
          <div className="stack">
            <Switch checked={p.enabled} onChange={(v) => setP({ enabled: v })} label={p.enabled ? "Popup is on" : "Popup is off"} />
            <div className="g2">
              <Text label="Headline" value={p.title} onChange={(v) => setP({ title: v })} max={70} />
              <Text label="Button text" value={p.buttonText} onChange={(v) => setP({ buttonText: v })} max={40} />
              <Area className="span-all" label="Message under the headline" rows={2} max={180} value={p.subtitle} onChange={(v) => setP({ subtitle: v })} />
              <Select label="Open after" value={String(p.delaySeconds)} onChange={(v) => setP({ delaySeconds: Number(v) })}
                options={[["2", "2 seconds"], ["4", "4 seconds"], ["6", "6 seconds"], ["10", "10 seconds"], ["15", "15 seconds"], ["30", "30 seconds"]]} />
              <Select label="How often" value={p.frequency} onChange={(v) => setP({ frequency: v as typeof p.frequency })}
                options={[["session", "Once per visit"], ["day", "Once a day"], ["always", "On every page (not recommended)"]]} />
            </div>
            <SingleImage label="Side photo" value={p.image} onChange={(v) => setP({ image: v })} folder="site" />
          </div>
        </Box>
        <p className="help">To test it, open the website in a private or incognito window. People who already filled it in won't see it again.</p>
      </div>
      <SaveBar onSave={save} saving={saving} dirty={dirty} />
    </>
  );
}
