import { Copy } from "lucide-react";
import { shortAddress } from "../utils/format";

export function TxHash({ value }) {
  if (!value) return null;
  return (
    <button className="btn btn-sm btn-outline-secondary" onClick={() => navigator.clipboard.writeText(value)}>
      <Copy size={14} /> {shortAddress(value)}
    </button>
  );
}
