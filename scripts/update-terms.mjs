// One-time migration: set terms_conditions on ALL existing itineraries to the
// new standard Terms & Conditions (identical to DEFAULT_TERMS_CONDITIONS).
// Usage: node scripts/update-terms.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- load VITE_* vars from .env (no dotenv dependency) ---
const env = {};
for (const line of readFileSync(join(__dirname, "..", ".env"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}

// Must stay byte-for-byte identical to DEFAULT_TERMS_CONDITIONS in src/lib/constants.ts
const NEW_TERMS = `Booking confirmation will be done only after receiving at least 50% advance payment. The remaining balance must be paid at least 72 hours before departure unless otherwise agreed by Adventure Holidays.

Hotel bookings, vehicles, tour arrangements, activities, and other services will be confirmed only after booking confirmation and are subject to availability.

The quotation price is valid only for 48 hours from the time it is shared and may change based on availability, seasonal pricing, vendor updates, currency changes, or other operational factors.

Payments made without prior confirmation or intimation may remain on hold until verified by Adventure Holidays.

Official payment details or payment links will be shared only through authorized Adventure Holidays communication channels.

Any requested changes to the trip must be informed at least 30 days before departure and are subject to availability and operational feasibility.

Approved trip changes or rescheduling requests may include additional charges.

Adventure Holidays is not responsible for delays, route changes, cancellations, or interruptions caused by weather conditions, natural disasters, traffic, government restrictions, strikes, public crowds, political situations, technical issues, or any unforeseen situations beyond our control.

Some sightseeing places may require walking, waiting time, or physical movement depending on local conditions. Travelers are requested to cooperate during the trip.

Travelers must follow the timings and instructions shared by the organizers for sightseeing and trip activities. Delays caused by travelers may result in skipping certain planned places or activities without refund.

Travelers are responsible for their own luggage, valuables, travel documents, and personal belongings. Adventure Holidays, organizers, drivers, vendors, or management are not responsible for any loss, theft, or damage.

A detailed trip briefing or presentation may be conducted before the trip for operational coordination and clarity.

By confirming the itinerary and/or proceeding with payment, the traveler confirms that they have reviewed and agreed to all itinerary details, inclusions/exclusions, payment terms, cancellation policies, and Terms & Conditions shared by Adventure Holidays.

Travelers are required to complete all pending payments within the agreed timeline. If the payment is not completed as agreed, Adventure Holidays reserves the right to suspend, modify, restrict, or cancel any booked services or the entire trip at any time.

If the trip is cancelled, suspended, or affected due to pending or incomplete payments from the traveler's side, no refund will be provided for any amount already paid.

Once the trip has started, no refund will be provided for cancellation, unused services, voluntary withdrawal, missed activities, or trip interruption under any circumstances.

Flights, visas, permits, event tickets, activities, special offers, and promotional bookings may be completely non-refundable depending on vendor policies.`;

// Must stay byte-for-byte identical to DEFAULT_CANCELLATION_POLICY in src/lib/constants.ts
const NEW_CANCELLATION = `If you cancel 45 days or more before the trip, 10% of the package amount will be deducted and the remaining amount will be refunded.

If you cancel between 15 to 44 days before the trip, 25% of the package amount will be deducted and the remaining amount will be refunded.

If you cancel between 7 to 14 days before the trip, 50% of the package amount will be deducted and the remaining amount will be refunded.

If you cancel within 72 hours before the trip or do not show up, no refund will be given.

Once the trip has started, no refund will be provided under any circumstances.

Refund processing time may vary depending on hotels, airlines, transport providers, activity vendors, or banks.

Refunds, if applicable, will be processed only after receiving confirmation from all respective vendors and service providers.`;

const supabase = createClient(url, key);

// Fetch all itinerary ids (paginated)
const ids = [];
const PAGE = 1000;
for (let from = 0; ; from += PAGE) {
  const { data, error } = await supabase
    .from("itineraries")
    .select("id")
    .order("created_at", { ascending: true })
    .range(from, from + PAGE - 1);
  if (error) {
    console.error("Fetch error:", error.message);
    process.exit(1);
  }
  ids.push(...data.map((r) => r.id));
  if (data.length < PAGE) break;
}

console.log(`Found ${ids.length} itineraries. Updating terms_conditions + cancellation_policy...`);

let ok = 0;
let failed = 0;
for (const id of ids) {
  const { error } = await supabase
    .from("itineraries")
    .update({
      terms_conditions: NEW_TERMS,
      cancellation_policy: NEW_CANCELLATION,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) {
    failed++;
    console.error(`  ✗ ${id}: ${error.message}`);
  } else {
    ok++;
  }
}

console.log(`Done. Updated: ${ok}, Failed: ${failed}, Total: ${ids.length}`);
process.exit(failed > 0 ? 1 : 0);
