import { API_BASE_URL } from "@/lib/api/config";

// Shape returned by the backend after it uploads the avatar to ImageBB.
type AvatarUploadResponse = {
  success?: boolean;
  message?: string;
  data?: { url?: string };
  error?: { message?: string };
};

// Uploads the donor avatar file through our backend proxy (never direct to
// ImageBB) and returns the hosted URL stored on the user record.
export async function uploadAvatar(file: File): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/uploads/avatar`, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
      credentials: "include",
    });
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }

  const payload = (await response
    .json()
    .catch(() => null)) as AvatarUploadResponse | null;

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.error?.message ||
        payload?.message ||
        "Avatar upload failed. Please try again.",
    );
  }

  const url = payload.data?.url;
  if (!url) {
    throw new Error("The server did not return an avatar URL.");
  }

  return url;
}
