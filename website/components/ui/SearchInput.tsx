"use client";
import { useRef, useState } from "react";

/**
 * The site's one search box: icon, input, and a clear button that appears once
 * something is typed. Escape also clears. Used on the home page, the listing
 * filter bar and the admin.
 *
 * Controlled (`value` + `onChange`) or uncontrolled (`name` for an ordinary form).
 */
type Props = {
  id: string;
  label: string;
  placeholder: string;
  value?: string;
  onChange?: (v: string) => void;
  name?: string;
  /** "hero": sits flush inside the home search bar. "bar": bordered, for filter bars and the admin. */
  variant?: "hero" | "bar";
  className?: string;
};

export function SearchInput({ id, label, placeholder, value, onChange, name, variant = "bar", className = "" }: Props) {
  const [inner, setInner] = useState("");
  const v = value !== undefined ? value : inner;
  const input = useRef<HTMLInputElement>(null);
  const set = (x: string) => {
    if (value === undefined) setInner(x);
    onChange?.(x);
  };

  return (
    <div className={`sbox sbox-${variant} ${className}`}>
      <label htmlFor={id} className={variant === "hero" ? "sbox-label" : "sr-only"}>{label}</label>
      <div className="sbox-row">
        <svg className="sbox-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input
          ref={input}
          id={id}
          name={name}
          type="search"
          className="sbox-input"
          value={v}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && v) { e.preventDefault(); set(""); }
          }}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {v && (
          <button
            type="button"
            className="sbox-clear"
            aria-label="Clear search"
            onClick={() => { set(""); input.current?.focus(); }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
          </button>
        )}
      </div>
    </div>
  );
}
