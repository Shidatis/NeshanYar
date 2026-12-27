// Independent allowlist for the localhost proxy, which cannot authenticate
// the dashboard session. Never trust model permissions sent by the browser.
export const models = [
  "gpt-5.6-luna",
  "gpt-6-luna",
  "gpt-6.1-terra",
  "gpt-6-sol",
  "gpt-6.1-sol",
  "gpt-6.2-sol",
  "gpt-6-astra",
  "gpt-6.2-astra",
  "gpt-6.3-astra",
];
const effortIds = ["none", "low", "medium", "high", "xhigh", "max"];
export function efforts(model: string) {
  const instant = [
    "gpt-5.6-luna",
    "gpt-6-luna",
    "gpt-6.1-terra",
    "gpt-6-sol",
  ].includes(model);
  return effortIds.filter((level) => instant || level !== "none");
}
