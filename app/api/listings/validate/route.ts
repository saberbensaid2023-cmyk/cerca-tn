import { validateListingSubmission } from "../../../../lib/marketplace/listing-submission.mjs";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return validateListingSubmission(request);
}
