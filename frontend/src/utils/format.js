export function shortAddress(value = "") {
  return value ? `${value.slice(0, 6)}...${value.slice(-4)}` : "Not connected";
}

export function formatNumber(value) {
  return new Intl.NumberFormat().format(Number(value || 0));
}
