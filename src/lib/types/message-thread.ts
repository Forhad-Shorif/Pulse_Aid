// Message conversation thread and its individual messages.

export type MessageThread = {
  id: string;
  subject: string;
  updatedAt: string;
  status: string;
  messages: {
    id: string;
    senderName: string;
    senderRole: string;
    body: string;
    createdAt: string;
    canDelete: boolean;
  }[];
};
