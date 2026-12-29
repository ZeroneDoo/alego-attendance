"use client";

import { useRef } from "react";
import { Search, X } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";

export function SearchInput({ label, value, onChange }: {
  label: string; value: string; onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return <InputGroup className="w-full flex-1">
    <InputGroupInput ref={ref} type="search" aria-label={label} placeholder={label} value={value}
      onChange={event => onChange(event.target.value)} className="[&::-webkit-search-cancel-button]:hidden" />
    <InputGroupAddon><Search aria-hidden size={16} /></InputGroupAddon>
    {value && <InputGroupAddon align="inline-end">
      <InputGroupButton size="icon-sm" aria-label="Bersihkan pencarian"
        onClick={() => { onChange(""); ref.current?.focus(); }}>
        <X size={16} />
      </InputGroupButton>
    </InputGroupAddon>}
  </InputGroup>;
}
