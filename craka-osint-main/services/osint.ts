const BASE = "https://api.b77bf911.workers.dev";

export interface OsintModule {
  id: string;
  label: string;
  icon: string;
  color: string;
  placeholder: string;
  paramKey: string;
  endpoint: string;
  creditsRequired: number;
  description: string;
}

export const OSINT_MODULES: OsintModule[] = [
  { id: "mobile", label: "Mobile", icon: "smartphone", color: "#00ff88", placeholder: "Enter mobile number", paramKey: "number", endpoint: `${BASE}/mobile`, creditsRequired: 5, description: "Lookup mobile number info" },
  { id: "aadhaar", label: "Aadhaar", icon: "credit-card", color: "#00d4ff", placeholder: "Enter Aadhaar ID", paramKey: "id", endpoint: `${BASE}/aadhaar`, creditsRequired: 10, description: "Aadhaar card lookup" },
  { id: "email", label: "Email", icon: "mail", color: "#bf5fff", placeholder: "Enter email address", paramKey: "address", endpoint: `${BASE}/email`, creditsRequired: 5, description: "Email address lookup" },
  { id: "gst", label: "GST", icon: "file-text", color: "#ffb800", placeholder: "Enter GST number", paramKey: "number", endpoint: `${BASE}/gst`, creditsRequired: 5, description: "GST number lookup" },
  { id: "telegram", label: "Telegram", icon: "send", color: "#00d4ff", placeholder: "Enter Telegram username", paramKey: "user", endpoint: `${BASE}/telegram`, creditsRequired: 5, description: "Telegram user lookup" },
  { id: "ifsc", label: "IFSC", icon: "dollar-sign", color: "#ff6b35", placeholder: "Enter IFSC code", paramKey: "code", endpoint: `${BASE}/ifsc`, creditsRequired: 3, description: "Bank IFSC code lookup" },
  { id: "rashan", label: "Ration Card", icon: "users", color: "#00ff88", placeholder: "Enter Aadhaar number", paramKey: "aadhaar", endpoint: `${BASE}/rashan`, creditsRequired: 8, description: "Ration card lookup via Aadhaar" },
  { id: "upi", label: "UPI", icon: "zap", color: "#bf5fff", placeholder: "Enter UPI ID", paramKey: "id", endpoint: `${BASE}/upi`, creditsRequired: 5, description: "UPI ID lookup" },
  { id: "upi2", label: "UPI 2", icon: "zap", color: "#ffb800", placeholder: "Enter UPI ID", paramKey: "id", endpoint: `${BASE}/upi2`, creditsRequired: 5, description: "UPI ID alternate lookup" },
  { id: "vehicle", label: "Vehicle", icon: "truck", color: "#ff6b35", placeholder: "Enter vehicle registration", paramKey: "registration", endpoint: `${BASE}/vehicle`, creditsRequired: 5, description: "Vehicle registration lookup" },
  { id: "v2", label: "V2 Search", icon: "search", color: "#00d4ff", placeholder: "Enter any query", paramKey: "query", endpoint: `${BASE}/v2`, creditsRequired: 7, description: "Advanced multi-query search" },
  { id: "pan", label: "PAN", icon: "briefcase", color: "#00ff88", placeholder: "Enter PAN number", paramKey: "pan", endpoint: `${BASE}/pan`, creditsRequired: 8, description: "PAN card lookup" },
  { id: "fastag", label: "FasTag", icon: "tag", color: "#bf5fff", placeholder: "Enter vehicle registration", paramKey: "vrn", endpoint: `${BASE}/fastag`, creditsRequired: 5, description: "FasTag vehicle lookup" },
  { id: "challan", label: "Challan", icon: "alert-triangle", color: "#ff4040", placeholder: "Enter vehicle registration", paramKey: "vrn", endpoint: `${BASE}/challan`, creditsRequired: 5, description: "Traffic challan lookup" },
  { id: "gas", label: "Gas", icon: "activity", color: "#ffb800", placeholder: "Enter gas consumer number", paramKey: "num", endpoint: `${BASE}/gas`, creditsRequired: 5, description: "Gas connection lookup" },
  { id: "number", label: "Number Info", icon: "phone", color: "#00ff88", placeholder: "Enter number", paramKey: "Number", endpoint: `${BASE}/Number`, creditsRequired: 5, description: "Number information lookup" },
  { id: "v3", label: "Vehicle Backup", icon: "database", color: "#00d4ff", placeholder: "Enter vehicle details", paramKey: "Vehicle Backup", endpoint: `${BASE}/v3`, creditsRequired: 7, description: "Backup vehicle data lookup" },
  { id: "photo", label: "Photo", icon: "image", color: "#bf5fff", placeholder: "Enter VI number", paramKey: "/vi", endpoint: `${BASE}/photo`, creditsRequired: 10, description: "Photo lookup via VI" },
  { id: "v4", label: "Vi Photo", icon: "camera", color: "#ff6b35", placeholder: "Enter Vi photo query", paramKey: "Vi photo", endpoint: `${BASE}/v4`, creditsRequired: 10, description: "Vi photo lookup" },
];

export async function performOsintLookup(
  module: OsintModule,
  query: string
): Promise<unknown> {
  const url = new URL(module.endpoint);
  url.searchParams.set(module.paramKey, query);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { "Accept": "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}
