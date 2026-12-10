import type { Settings } from "@/lib/types";
import { imgUrl } from "@/lib/img";
import { BrandMark } from "../icons";

/** Uploaded company logo if there is one, otherwise the drawn mark. */
export function Logo({ s, dark = false }: { s: Settings; dark?: boolean }) {
  const logo = s.brand?.logo;
  const showName = !logo || s.brand.showName;
  return (
    <>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={`brand-logo${dark ? " on-dark" : ""}`} src={imgUrl(logo, 400)} alt={showName ? "" : "Shine Properties"} width={200} height={48} decoding="async" />
      ) : (
        <BrandMark />
      )}
      {showName && (
        <span className="brand-text">
          <strong>Shine Properties</strong>
          <small>Mira Road East</small>
        </span>
      )}
    </>
  );
}
