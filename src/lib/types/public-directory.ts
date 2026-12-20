// Safe public record returned by the registered donor search API.

export type RegisteredDonor = {
  id: string;
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  image: string | null;
};
