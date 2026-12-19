// Donation commitment/history record returned by the dashboard API.

export type DonationRecord = {
  id: string;
  requestId: string;
  recipientName: string;
  hospitalName: string;
  address: string;
  requesterName: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  status: string;
};
