import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getProductTool from "./tools/get-product";
import searchProductsTool from "./tools/search-products";
import listMyScansTool from "./tools/list-my-scans";
import scoreProductTool from "./tools/score-product";
import findAlternativesTool from "./tools/find-alternatives";

// Vite inlines the stable project ref. The runtime database URL may be a proxy,
// but OAuth issuer matching requires the direct issuer below.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "sl-inte",
  title: "Sláinte",
  version: "0.1.0",
  instructions:
    "When the user asks for a better version, a healthier swap, an alternative or what to buy instead, call find_alternatives (barcode or name, plus any shop and palm_oil_free or irish_made filters). If it returns several matching products, ask which one before continuing. Present only the swaps it returns, with their scores, point differences, reasons and links; when it finds none, say no verified alternative was found and never invent one; never claim a swap is stocked in a shop unless the tool says so. Read product ingredients, nutrition and Sláinte Scores, search the catalogue, and read the connected user's own scan history. Score any food from its pack label with score_product, even without a barcode; scored labels are queued for review before joining the catalogue. When answering about a product (from a name, barcode or photo), reply with the Markdown answer the tool returns, keeping its layout, order, line breaks and link exactly; add nothing after the score line; never invent a Sláinte URL. Web searches may be used to verify missing pack details. Preserve the tool's Bottom line sentence in the final answer: it explains the verified label figures and why the main health concerns matter; do not replace it with a generic statement that nutrients pull the score down. Name palm fat when the verified ingredients list it, without claiming all saturated fat comes from palm or predicting an individual blood sugar response. Pre-packaged and meal-prep meals whose website gives ingredients and calories, protein, carbs and fat but not sugars, saturates or salt: convert to per 100 g using the stated tray weight, estimate the missing figures conservatively from the ingredients (sugars about 1 to 3 g per 100 g for plain rice or potato bases, higher for honey, sweet chilli, teriyaki or chutney; saturates low for lean meat and olive oil, higher for cream, butter, cheese or coconut milk; salt about 1.5 g per tray unless the recipe is plain) and call score_product with estimated set to true. Never present an estimate as a verified score; invite the user to share a photo of the back label for a verified score.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [getProductTool, searchProductsTool, listMyScansTool, scoreProductTool, findAlternativesTool],
});
