const INSTAGRAM_API_URL = 'https://graph.instagram.com';

interface InstagramMedia {
  id: string;
  media_type: string;
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp: string;
  permalink: string;
}

interface CreateMediaResponse {
  id: string;
}

export async function getInstagramUser(accessToken: string) {
  const response = await fetch(
    `${INSTAGRAM_API_URL}/me?fields=id,username,media_count&access_token=${accessToken}`
  );
  return response.json();
}

export async function getInstagramMedia(accessToken: string) {
  const response = await fetch(
    `${INSTAGRAM_API_URL}/me/media?fields=id,media_type,media_url,thumbnail_url,caption,timestamp,permalink&access_token=${accessToken}`
  );
  const data = await response.json();
  return data.data as InstagramMedia[];
}

export async function createMediaContainer(
  accessToken: string,
  videoUrl: string,
  caption: string
) {
  const response = await fetch(`${INSTAGRAM_API_URL}/me/media`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      access_token: accessToken,
      media_type: 'VIDEO',
      video_url: videoUrl,
      caption: caption,
    }),
  });

  const data = await response.json();
  return data as CreateMediaResponse;
}

export async function publishMedia(accessToken: string, creationId: string) {
  const response = await fetch(`${INSTAGRAM_API_URL}/me/media_publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      access_token: accessToken,
      creation_id: creationId,
    }),
  });

  const data = await response.json();
  return data as { id: string };
}

export async function getContainerStatus(
  accessToken: string,
  containerId: string
) {
  const response = await fetch(
    `${INSTAGRAM_API_URL}/${containerId}?fields=id,status_code&access_token=${accessToken}`
  );
  return response.json();
}