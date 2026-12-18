import { API_BASE_URL } from "@/lib/api/config";

// Shape returned by the backend after it uploads the avatar to ImageBB.
// The live contract should expose `data.url`; alternates cover safe DTO variants.
type AvatarUploadResponse = {
  success?: boolean;
  data?: {
    url?: string;
    avatarUrl?: string;
    imageUrl?: string;
  };
  error?: {
    message?: string;
  };
};

// Uploads the donor avatar through our backend proxy (never direct to ImageBB)
// and returns the hosted URL that the API stores in MongoDB.
export async function uploadAvatar(file: File): Promise<string> {
  const body = new FormData();
  body.append("avatar", file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/uploads/avatar`, {
      method: "POST",
      body,
      credentials: "include",
    });
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | AvatarUploadResponse
    | null;

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.error?.message || "Avatar upload failed. Please try again.",
    );
  }

  const url =
    payload.data?.url ?? payload.data?.avatarUrl ?? payload.data?.imageUrl;

  if (!url) {
    throw new Error("The server did not return an avatar URL.");
  }

  return url;
}
