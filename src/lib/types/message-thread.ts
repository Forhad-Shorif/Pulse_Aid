// Message conversation thread and its individual messages.

export type MessageThread = {
  id: string;
  subject: string;
  category: string;
  counterpartRole: string;
  counterpartUserId: string;
  counterpartName: string;
  counterpartDistrict: string;
  lastMessageAt: string;
  updatedAt: string;
  status: string;
  messages: {
    id: string;
    senderUserId: string;
    senderName: string;
    senderRole: string;
    body: string;
    createdAt: string;
    canDelete: boolean;
  }[];
};
