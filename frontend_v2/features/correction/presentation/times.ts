export function wib(value?: string | null) {
  if (!value) return "";
  if (!value.includes("T")) return value.slice(-8);
  return new Date(value).toLocaleTimeString("en-GB", {timeZone:"Asia/Jakarta", hourCycle:"h23"});
}
export function full(value: string) {
  return value.length === 5 ? value + ":00" : value;
}
export function span(start: string, end: string) {
  const seconds = (v: string) => full(v).split(":").reduce((n,part)=>60*n+Number(part),0);
  if (!start || !end) return "—";
  const diff = seconds(end)-seconds(start);
  return diff <= 0 ? "Urutan tidak valid" : new Date(diff*1000).toISOString().slice(11,19);
}
