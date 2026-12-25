import { sizeGuide } from "./products";

type ChartProps = {
  unit: "in" | "cm";
  size?: string;
  onChoose?: (size: string) => void;
};

export function SizeChart({unit, size, onChoose}: ChartProps) {
  return (
    <table className="fit-chart">
      <caption>Body measurements in {unit==="cm"?"centimetres":"inches"}</caption>
      <thead><tr><th scope="col">Size</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hips</th></tr></thead>
      <tbody>{sizeGuide.map(row=><tr key={row.size} className={row.size===size?"chosen":""}>
        <th scope="row">{onChoose?<button type="button" aria-label={`Choose size ${row.size}`} aria-pressed={row.size===size} onClick={()=>onChoose(row.size)}>{row.size}</button>:row.size}</th>
        {[row.bust,row.waist,row.hips].map((value,column)=><td key={column}>{unit==="cm"?Number((value*2.54).toFixed(1)):value}</td>)}
      </tr>)}</tbody>
    </table>
  );
}
