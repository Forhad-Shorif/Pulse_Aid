// Blood request status union and normalized request record shape.

export type RequestStatus = "pending" | "in_progress" | "done" | "canceled";

export type BloodRequest = {
  id: string;
  recipientName: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  createdAt: string;
};
