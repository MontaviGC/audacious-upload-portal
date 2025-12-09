import { getGoogleDriveClient, getGoogleSheetClient, getGmailClient } from './google-clients';
import type { UploadFormData } from '@shared/schema';
import { Readable } from 'stream';

interface UploadedFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

const ROOT_FOLDER_ID = '1lPc04xYy4-XvQQJWP7L6tnMlJUBL6zfj';
const SPREADSHEET_ID = '1Q79J8dKbtWEWXj9Fm3qsbPDfv-BYTkTlDSJha-vkEq8';
const AGENCY_EMAIL = 'admin@theaudaciousagency.com';

export async function processUpload(
  formData: UploadFormData,
  files: UploadedFile[]
) {
  const { businessName, email } = formData;

  const { businessFolderId, assetsFolderId } = await createFolderStructure(businessName);
  
  const fileNames = files.map(f => f.originalname);
  
  await uploadFilesToDrive(files, assetsFolderId);
  
  await shareAssetsFolder(assetsFolderId, email);
  
  const assetsFolderUrl = `https://drive.google.com/drive/folders/${assetsFolderId}`;
  
  await logToGoogleSheets(businessName, email, fileNames, assetsFolderUrl);
  
  await sendNotificationEmails(businessName, email, assetsFolderUrl, fileNames);

  return {
    folderId: assetsFolderId,
    folderUrl: assetsFolderUrl,
    uploadedFiles: files.length,
    businessName: businessName
  };
}

export async function sendLinkToTeamMember(
  teamMemberEmail: string,
  businessName: string,
  folderUrl: string
): Promise<void> {
  const gmail = await getGmailClient();

  const emailContent = createEmailMessage(
    teamMemberEmail,
    `Client Upload Folder Shared - ${businessName}`,
    `Hi there,

A team member has shared a client upload folder with you.

Business Name: ${businessName}
Folder Link: ${folderUrl}

Best regards,
The Audacious Agency`
  );

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: emailContent
    }
  });
}

async function createFolderStructure(businessName: string): Promise<{ businessFolderId: string; assetsFolderId: string }> {
  const drive = await getGoogleDriveClient();
  
  const businessFolderResponse = await drive.files.create({
    requestBody: {
      name: businessName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [ROOT_FOLDER_ID]
    },
    fields: 'id',
    supportsAllDrives: true
  });

  const businessFolderId = businessFolderResponse.data.id!;

  const subfolderNames = [
    `${businessName} Assets`,
    'Approach',
    'Articles',
    'Awards'
  ];

  const subfolderPromises = subfolderNames.map(folderName =>
    drive.files.create({
      requestBody: {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [businessFolderId]
      },
      fields: 'id, name',
      supportsAllDrives: true
    })
  );

  const subfolderResults = await Promise.all(subfolderPromises);
  
  const assetsFolder = subfolderResults.find(r => r.data.name === `${businessName} Assets`);
  const assetsFolderId = assetsFolder?.data.id!;

  return { businessFolderId, assetsFolderId };
}

async function uploadFilesToDrive(
  files: UploadedFile[],
  folderId: string
): Promise<string[]> {
  const drive = await getGoogleDriveClient();
  const uploadedIds: string[] = [];

  for (const file of files) {
    const response = await drive.files.create({
      requestBody: {
        name: file.originalname,
        parents: [folderId]
      },
      media: {
        mimeType: file.mimetype,
        body: Readable.from(file.buffer)
      },
      fields: 'id',
      supportsAllDrives: true
    });

    if (response.data.id) {
      uploadedIds.push(response.data.id);
    }
  }

  return uploadedIds;
}

async function shareAssetsFolder(assetsFolderId: string, email: string): Promise<void> {
  const drive = await getGoogleDriveClient();

  await drive.permissions.create({
    fileId: assetsFolderId,
    requestBody: {
      type: 'anyone',
      role: 'writer'
    },
    supportsAllDrives: true
  });

  await drive.permissions.create({
    fileId: assetsFolderId,
    requestBody: {
      type: 'user',
      role: 'writer',
      emailAddress: email
    },
    supportsAllDrives: true,
    sendNotificationEmail: false
  });
}

async function logToGoogleSheets(
  businessName: string,
  email: string,
  fileNames: string[],
  folderUrl: string
): Promise<void> {
  const sheets = await getGoogleSheetClient();

  const timestamp = new Date().toISOString();
  const fileNamesStr = fileNames.join(', ');
  const numberOfFiles = fileNames.length;
  
  const values = [[timestamp, businessName, email, fileNamesStr, folderUrl, numberOfFiles]];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Sheet1!A:F',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values
    }
  });
}

async function sendNotificationEmails(
  businessName: string,
  clientEmail: string,
  folderUrl: string,
  fileNames: string[]
): Promise<void> {
  const gmail = await getGmailClient();

  const emailContent = createEmailMessage(
    clientEmail,
    `Your Audacious Upload Folder is Ready - ${businessName}`,
    `Hi there,

Thank you for submitting your files.
Your dedicated folder has been created and is ready to access.

Business Name: ${businessName}
Files Uploaded: ${fileNames.length}
File Names: ${fileNames.join(', ')}

Folder Link: ${folderUrl}

You can upload additional files directly to this folder at any time.

Best regards,
The Audacious Agency`,
    AGENCY_EMAIL
  );

  try {
    console.log('Sending notification email to:', clientEmail, 'CC:', AGENCY_EMAIL);
    const result = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: emailContent
      }
    });
    console.log('Notification email sent successfully, message ID:', result.data.id);
  } catch (error) {
    console.error('Failed to send notification email:', error);
  }
}

function createEmailMessage(to: string, subject: string, body: string, cc?: string): string {
  const headers = [
    `To: ${to}`,
  ];
  
  if (cc) {
    headers.push(`Cc: ${cc}`);
  }
  
  headers.push(
    'Content-Type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${subject}`
  );
  
  const message = [...headers, '', body].join('\n');

  return Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
