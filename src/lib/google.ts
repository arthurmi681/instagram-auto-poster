import { google } from 'googleapis';

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`
);

export function getAuthUrl() {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/drive.file',
    ],
  });
}

export async function getTokens(code: string) {
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

export async function listVideos(accessToken: string, folderId?: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const drive = google.drive({ version: 'v3', auth });

  const query = folderId
    ? `'${folderId}' in parents and (mimeType='video/mp4' or mimeType='video/quicktime' or mimeType='video/x-msvideo') and trashed=false`
    : `mimeType='video/mp4' or mimeType='video/quicktime' or mimeType='video/x-msvideo' and trashed=false`;

  const response = await drive.files.list({
    q: query,
    fields: 'files(id, name, mimeType, thumbnailLink, webContentLink, createdTime)',
    orderBy: 'createdTime desc',
  });

  return response.data.files || [];
}

export async function getVideoStream(accessToken: string, fileId: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const drive = google.drive({ version: 'v3', auth });

  const response = await drive.files.get({
    fileId,
    alt: 'media',
  });

  return response.data;
}

export async function getFileMetadata(accessToken: string, fileId: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const drive = google.drive({ version: 'v3', auth });

  const response = await drive.files.get({
    fileId,
    fields: 'id, name, mimeType, size, thumbnailLink',
  });

  return response.data;
}

export { oauth2Client };