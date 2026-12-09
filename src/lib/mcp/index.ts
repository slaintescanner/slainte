import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getProductTool from "./tools/get-product";
import searchProductsTool from "./tools/search-products";
import listMyScansTool from "./tools/list-my-scans";
import scoreProductTool from "./tools/score-product";

// Vite inlines the stable project ref. The runtime database URL may be a proxy,
// but OAuth issuer matching requires the direct issuer below.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "sl-inte",
  title: "Sláinte",
  version: "0.1.0",
  instructions:
    "Read product ingredients, nutrition and Sláinte Scores, search the catalogue, and read the connected user's own scan history. Score any food from its pack label with score_product, even without a barcode; scored labels are queued for review before joining the catalogue. When answering about a product (from a name, barcode or photo), reply with the Markdown answer the tool returns, keeping its layout, order, line breaks and link exactly; add nothing after the score line; never invent a Sláinte URL. Web searches may be used to verify missing pack details. Preserve the tool's Bottom line sentence in the final answer: it explains the verified label figures and why the main health concerns matter; do not replace it with a generic statement that nutrients pull the score down. Name palm fat when the verified ingredients list it, without claiming all saturated fat comes from palm or predicting an individual blood sugar response.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [getProductTool, searchProductsTool, listMyScansTool, scoreProductTool],
});
