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

// Composes a blood request address from the hospital name, free-text full
// address and location fields without duplicating shared segments.
export function buildRequestAddress(request: {
  hospitalName?: string | null;
  fullAddress?: string | null;
  district?: string | null;
  upazila?: string | null;
}): string {
  return buildAddressText(
    request.hospitalName,
    request.fullAddress,
    request.district,
    request.upazila,
  );
}
