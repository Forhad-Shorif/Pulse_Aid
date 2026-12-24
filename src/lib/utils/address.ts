// Lowercases and drops punctuation/spacing so repeated address parts match
// even when one source writes "Madaripur - Shibchar Road" and another writes
// "Madaripur, Shibchar".
function normalizeAddressPart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, " ")
    .trim();
}

// Builds a copy-ready address without repeating pieces that are already part
// of a richer value (e.g. `fullAddress` already includes the hospital name or
// `area` already includes the upazila). Stored data stays untouched; only the
// composed text is deduplicated.
export function buildAddressText(
  ...rawParts: Array<string | null | undefined>
): string {
  let address = "";
  let normalizedAddress = "";

  for (const raw of rawParts) {
    const part = raw?.trim();
    if (!part) continue;

    const normalizedPart = normalizeAddressPart(part);
    if (!normalizedPart) continue;

    if (!normalizedAddress) {
      address = part;
      normalizedAddress = normalizedPart;
      continue;
    }

    // Same or narrower text is already covered by the accumulated address.
    if (normalizedAddress.includes(normalizedPart)) continue;

    // A longer incoming part contains everything collected so far, so replace
    // instead of appending a duplicated prefix.
    if (normalizedPart.includes(normalizedAddress)) {
      address = part;
      normalizedAddress = normalizedPart;
      continue;
    }

    address = `${address}, ${part}`;
    normalizedAddress = `${normalizedAddress} ${normalizedPart}`;
  }

  return address;
}

// Escapes user-provided place names before using them inside a regex.
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Removes a leading "District - " route prefix so the district appears once,
// in its canonical position at the end of the copied address.
function stripDistrictPrefix(segment: string, district: string): string {
  if (!district) return segment;
  const pattern = new RegExp(`^${escapeRegex(district)}\\s*[-–—/]\\s*`, "i");
  return segment.replace(pattern, "").trim();
}

// Composes a canonical request address: Hospital, Street, Upazila, District.
// Free-text fullAddress values often repeat the hospital or start roads with
// "District - "; those pieces are cleaned up without editing stored data.
export function buildRequestAddress(request: {
  hospitalName?: string | null;
  fullAddress?: string | null;
  district?: string | null;
  upazila?: string | null;
}): string {
  const hospital = request.hospitalName?.trim() ?? "";
  const fullAddress = request.fullAddress?.trim() ?? "";
  const upazila = request.upazila?.trim() ?? "";
  const district = request.district?.trim() ?? "";

  // Segments that only repeat one of the canonical fields are skipped.
  const skip = new Set(
    [hospital, upazila, district]
      .map(normalizeAddressPart)
      .filter(Boolean),
  );
  const hospitalPrefix = hospital
    ? new RegExp(`^${escapeRegex(hospital)}\\s*(?:[,;-]\\s*)?`, "i")
    : null;
  const streetParts: string[] = [];

  for (const rawSegment of fullAddress.split(",")) {
    let segment = rawSegment.trim();
    if (!segment) continue;

    // Drop the hospital name when fullAddress repeats it at the segment start.
    if (hospitalPrefix?.test(segment)) {
      segment = segment.replace(hospitalPrefix, "").trim();
    }
    if (!segment) continue;

    segment = stripDistrictPrefix(segment, district);
    if (!segment) continue;

    if (skip.has(normalizeAddressPart(segment))) continue;
    streetParts.push(segment);
  }

  // Builds parts in fixed order and ignores exact duplicates.
  const parts: string[] = [];
  const seen = new Set<string>();
  const addPart = (value: string) => {
    const normalized = normalizeAddressPart(value);
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    parts.push(value);
  };

  addPart(hospital);
  for (const part of streetParts) addPart(part);
  addPart(upazila);
  addPart(district);

  return parts.join(", ");
}
