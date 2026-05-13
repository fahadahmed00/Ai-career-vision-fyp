import Vapi from "@vapi-ai/web";

const vapiToken = process.env.NEXT_PUBLIC_VAPI_API_KEY;
console.log("ASSISTANT ID:", process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
if (!vapiToken) {
    console.error("Missing NEXT_PUBLIC_VAPI_API_KEY. Vapi will not start without a valid token.");
}

export const vapi = new Vapi(vapiToken ?? "");
