// Bangladesh division dataset kept ready for future use. Districts already
// carry division_id, so enabling a division filter later needs no data changes.
// Rows stay in source id order and keep both English and Bangla names.

export type Division = {
  id: string;
  name: string;
  bn_name: string;
};

export const DIVISIONS: readonly Division[] = [
  { id: "1", name: "Chattogram", bn_name: "চট্টগ্রাম" },
  { id: "2", name: "Rajshahi", bn_name: "রাজশাহী" },
  { id: "3", name: "Khulna", bn_name: "খুলনা" },
  { id: "4", name: "Barishal", bn_name: "বরিশাল" },
  { id: "5", name: "Sylhet", bn_name: "সিলেট" },
  { id: "6", name: "Dhaka", bn_name: "ঢাকা" },
  { id: "7", name: "Rangpur", bn_name: "রংপুর" },
  { id: "8", name: "Mymensingh", bn_name: "ময়মনসিংহ" },
];

// Looks up a division record by its stable source id.
export function getDivisionById(id: string): Division | undefined {
  return DIVISIONS.find((division) => division.id === id);
}
