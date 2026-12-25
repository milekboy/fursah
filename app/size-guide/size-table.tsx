"use client";

import { useState } from "react";
import { SizeChart } from "../size-chart";

export function SizeTable() {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  return <section className="guide-table" aria-label="Size chart">
    <div className="guide-units" role="group" aria-label="Measurement unit">
      <button type="button" aria-pressed={unit==="in"} onClick={()=>setUnit("in")}>Inches</button>
      <button type="button" aria-pressed={unit==="cm"} onClick={()=>setUnit("cm")}>Centimetres</button>
    </div>
    <SizeChart unit={unit} />
  </section>;
}
