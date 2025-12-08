import { getGoogleDriveClient, getGoogleSheetClient, getGmailClient } from './google-clients';
import type { UploadFormData } from '@shared/schema';
import type multer from 'multer';
import { Readable } from 'stream';

const SPREADSHEET_ID = '1Q79J8dKbtWEWXj9Fm3qsbPDfv-BYTkTlDSJha-vkEq8';
const AGENCY_EMAIL = 'admin@theaudaciousagency.com';
const ROOT_FOLDER_NAME = 'Audacious Agency Client Uploads';

let cachedRootFolderId: string | null = null;

export async function processUpload(
  formData: UploadFormData,
  files: multer.File[]
) {
  const { businessName, email } = formData;

  const businessFolderId = await createFolderStructure(businessName);
  
  const assetsFolderId = await findSubfolder(businessFolderId, `${businessName} Assets`);
  
  const uploadedFileIds = await uploadFilesToDrive(files, assetsFolderId!);
  
  await shareFolder(businessFolderId, email);
  
  await logToGoogleSheets(businessName, email, files.length);
  
  await sendNotificationEmails(businessName, email, businessFolderId, files.length);

  return {
    folderId: businessFolderId,
    folderUrl: `https://drive.google.com/drive/folders/${businessFolderId}`,
    uploadedFiles: uploadedFileIds.length
  };
}

async function getOrCreateRootFolder(): Promise<string> {
  if (cachedRootFolderId) {
    return cachedRootFolderId;
  }

  const drive = await getGoogleDriveClient();

  const searchResponse = await drive.files.list({
    q: `name='${ROOT_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id, name)',
    spaces: 'drive'
  });

  if (searchResponse.data.files && searchResponse.data.files.length > 0) {
    cachedRootFolderId = searchResponse.data.files[0].id!;
    return cachedRootFolderId;
  }

  const createResponse = await drive.files.create({
    requestBody: {
      name: ROOT_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder'
    },
    fields: 'id'
  });

  cachedRootFolderId = createResponse.data.id!;
  return cachedRootFolderId;
}

async function createFolderStructure(businessName: string): Promise<string> {
  const drive = await getGoogleDriveClient();
  const rootFolderId = await getOrCreateRootFolder();
  
  const businessFolderMetadata = {
    name: `${businessName} Folder`,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [rootFolderId]
  };

  const businessFolderResponse = await drive.files.create({
    requestBody: businessFolderMetadata,
    fields: 'id'
  });

  const businessFolderId = businessFolderResponse.data.id!;

  const subfolders = [
    `${businessName} Assets`,
    'Approach',
    'Articles',
    'Awards'
  ];

  await Promise.all(
    subfolders.map(folderName =>
      drive.files.create({
        requestBody: {
          name: folderName,
          mimeType: 'application/vnd.google-apps.folder',
          parents: [businessFolderId]
        },
        fields: 'id'
      })
    )
  );

  return businessFolderId;
}

async function findSubfolder(parentFolderId: string, folderName: string): Promise<string | null> {
  const drive = await getGoogleDriveClient();
  
  const response = await drive.files.list({
    q: `name='${folderName}' and '${parentFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id, name)',
    spaces: 'drive'
  });

  return response.data.files?.[0]?.id || null;
}

async function uploadFilesToDrive(
  files: multer.File[],
  folderId: string
): Promise<string[]> {
  const drive = await getGoogleDriveClient();
  const uploadedIds: string[] = [];

  for (const file of files) {
    const fileMetadata = {
      name: file.originalname,
      parents: [folderId]
    };

    const media = {
      mimeType: file.mimetype,
      body: Readable.from(file.buffer)
    };

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id'
    });

    if (response.data.id) {
      uploadedIds.push(response.data.id);
    }
  }

  return uploadedIds;
}

async function shareFolder(folderId: string, email: string): Promise<void> {
  const drive = await getGoogleDriveClient();

  await drive.permissions.create({
    fileId: folderId,
    requestBody: {
      type: 'user',
      role: 'writer',
      emailAddress: email
    },
    sendNotificationEmail: false
  });
}

async function logToGoogleSheets(
  businessName: string,
  email: string,
  fileCount: number
): Promise<void> {
  const sheets = await getGoogleSheetClient();

  const timestamp = new Date().toISOString();
  
  const values = [[timestamp, businessName, email, fileCount]];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Sheet1!A:D',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values
    }
  });
}

async function sendNotificationEmails(
  businessName: string,
  email: string,
  folderId: string,
  fileCount: number
): Promise<void> {
  const gmail = await getGmailClient();
  const folderUrl = `https://drive.google.com/drive/folders/${folderId}`;

  const agencyEmailContent = createEmailMessage(
    AGENCY_EMAIL,
    'New Client Upload Portal Submission',
    `A new client has submitted files through the upload portal.\n\nBusiness Name: ${businessName}\nEmail: ${email}\nFiles Uploaded: ${fileCount}\n\nFolder: ${folderUrl}`
  );

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: agencyEmailContent
    }
  });

  const clientEmailContent = createEmailMessage(
    email,
    `Your Upload Folder is Ready - ${businessName}`,
    `Hello!\n\nThank you for submitting your files. Your dedicated folder has been created and is ready to access.\n\nFolder Link: ${folderUrl}\n\nYou can upload additional files directly to this folder at any time.\n\nBest regards,\nThe Audacious Agency`
  );

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: clientEmailContent
    }
  });
}

function createEmailMessage(to: string, subject: string, body: string): string {
  const message = [
    `To: ${to}`,
    'Content-Type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${subject}`,
    '',
    body
  ].join('\n');

  return Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
