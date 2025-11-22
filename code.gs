// Configuration
const FOLDER_ID = 'YOUR_GOOGLE_DRIVE_FOLDER_ID'; // Ganti dengan ID folder Google Drive Anda
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'; // Ganti dengan ID Google Sheets untuk log

// Main function to serve HTML
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('PGRI Maluku Tengah - Upload Center')
    .setFavicon('https://cdn-icons-png.flaticon.com/512/3135/3135755.png')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Upload file function
function uploadFile(data) {
  try {
    // Get or create main folder
    const mainFolder = DriveApp.getFolderById(FOLDER_ID);
    
    // Create date-based subfolder structure
    const now = new Date();
    const year = now.getFullYear();
    const month = Utilities.formatDate(now, Session.getScriptTimeZone(), 'MM-MMMM');
    const day = Utilities.formatDate(now, Session.getScriptTimeZone(), 'dd');
    
    // Create year folder
    let yearFolder;
    const yearFolders = mainFolder.getFoldersByName(year.toString());
    if (yearFolders.hasNext()) {
      yearFolder = yearFolders.next();
    } else {
      yearFolder = mainFolder.createFolder(year.toString());
    }
    
    // Create month folder
    let monthFolder;
    const monthFolders = yearFolder.getFoldersByName(month);
    if (monthFolders.hasNext()) {
      monthFolder = monthFolders.next();
    } else {
      monthFolder = yearFolder.createFolder(month);
    }
    
    // Create day folder
    let dayFolder;
    const dayFolderName = `${day}-${Utilities.formatDate(now, Session.getScriptTimeZone(), 'EEEE')}`;
    const dayFolders = monthFolder.getFoldersByName(dayFolderName);
    if (dayFolders.hasNext()) {
      dayFolder = dayFolders.next();
    } else {
      dayFolder = monthFolder.createFolder(dayFolderName);
    }
    
    // Decode base64 file
    const blob = Utilities.newBlob(Utilities.base64Decode(data.fileData));
    blob.setContentType(data.fileType);
    
    // Generate unique filename
    const timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), 'HHmmss');
    const uploaderName = data.uploader.replace(/\s+/g, '_');
    const extension = data.fileName.split('.').pop();
    const newFileName = `${timestamp}_${uploaderName}_${data.what.substring(0, 30).replace(/\s+/g, '_')}.${extension}`;
    blob.setName(newFileName);
    
    // Save file to Drive
    const file = dayFolder.createFile(blob);
    
    // Generate Instagram caption
    const whenDate = new Date(data.when);
    const formattedDate = Utilities.formatDate(whenDate, Session.getScriptTimeZone(), 'dd MMMM yyyy, HH:mm');
    
    const caption = `📍 ${data.what}

👥 ${data.who}
📅 ${formattedDate} WIT
📌 ${data.where}

${data.why}

${data.how}

#PGRI #PGRIMalukuTengah #Pendidikan #GuruHebat #GuruPenggerakMaluku #PendidikanIndonesia`;
    
    // Create caption text file
    const captionBlob = Utilities.newBlob(caption, 'text/plain', `caption_${newFileName}.txt`);
    dayFolder.createFile(captionBlob);
    
    // Log to spreadsheet
    logToSpreadsheet({
      timestamp: now,
      fileName: newFileName,
      fileUrl: file.getUrl(),
      uploader: data.uploader,
      what: data.what,
      who: data.who,
      where: data.where,
      when: formattedDate,
      why: data.why,
      how: data.how,
      caption: caption,
      folderPath: `/${year}/${month}/${dayFolderName}/`
    });
    
    // Send email notification (optional)
    sendEmailNotification({
      fileName: newFileName,
      uploader: data.uploader,
      fileUrl: file.getUrl(),
      caption: caption
    });
    
    return {
      success: true,
      fileUrl: file.getUrl(),
      fileName: newFileName,
      message: 'File berhasil diupload!'
    };
    
  } catch (error) {
    console.error('Upload error:', error);
    throw new Error('Gagal upload file: ' + error.toString());
  }
}

// Log to Google Sheets
function logToSpreadsheet(data) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Upload Log');
    
    // Create sheet if doesn't exist
    if (!sheet) {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      const newSheet = spreadsheet.insertSheet('Upload Log');
      
      // Add headers
      const headers = [
        'Timestamp',
        'Nama File',
        'URL File',
        'Pengunggah',
        'What',
        'Who',
        'Where',
        'When',
        'Why',
        'How',
        'Caption',
        'Folder Path',
        'Status'
      ];
      newSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      newSheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      
      sheet = newSheet;
    }
    
    // Add data
    const row = [
      data.timestamp,
      data.fileName,
      data.fileUrl,
      data.uploader,
      data.what,
      data.who,
      data.where,
      data.when,
      data.why,
      data.how,
      data.caption,
      data.folderPath,
      'Pending'
    ];
    
    sheet.appendRow(row);
    
  } catch (error) {
    console.error('Logging error:', error);
  }
}

// Send email notification
function sendEmailNotification(data) {
  try {
    // Ganti dengan email admin
    const adminEmail = 'admin@pgri-malteng.com';
    
    const subject = `[PGRI Upload] File baru dari ${data.uploader}`;
    const body = `
File baru telah diupload ke sistem PGRI Maluku Tengah:

Pengunggah: ${data.uploader}
Nama File: ${data.fileName}
Link File: ${data.fileUrl}

Caption Instagram:
${data.caption}

--
Sistem Upload PGRI Maluku Tengah
    `;
    
    // Uncomment to activate email notification
    // MailApp.sendEmail(adminEmail, subject, body);
    
  } catch (error) {
    console.error('Email error:', error);
  }
}

// Get upload statistics
function getUploadStats() {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Upload Log');
    if (!sheet) return { total: 0, pending: 0, posted: 0 };
    
    const data = sheet.getDataRange().getValues();
    const stats = {
      total: data.length - 1, // Exclude header
      pending: 0,
      posted: 0
    };
    
    for (let i = 1; i < data.length; i++) {
      const status = data[i][12]; // Status column
      if (status === 'Pending') stats.pending++;
      if (status === 'Posted') stats.posted++;
    }
    
    return stats;
  } catch (error) {
    return { total: 0, pending: 0, posted: 0 };
  }
}

// Get recent uploads
function getRecentUploads(limit = 10) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Upload Log');
    if (!sheet) return [];
    
    const lastRow = sheet.getLastRow();
    const startRow = Math.max(2, lastRow - limit + 1);
    const numRows = Math.min(limit, lastRow - 1);
    
    if (numRows <= 0) return [];
    
    const data = sheet.getRange(startRow, 1, numRows, 13).getValues();
    
    return data.reverse().map(row => ({
      timestamp: row[0],
      fileName: row[1],
      fileUrl: row[2],
      uploader: row[3],
      what: row[4],
      status: row[12]
    }));
    
  } catch (error) {
    return [];
  }
}

// Mark as posted (for admin use)
function markAsPosted(fileName) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Upload Log');
    if (!sheet) return false;
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === fileName) {
        sheet.getRange(i + 1, 13).setValue('Posted');
        sheet.getRange(i + 1, 14).setValue(new Date()); // Posted date
        return true;
      }
    }
    
    return false;
  } catch (error) {
    return false;
  }
}

// Clean old files (optional, run monthly)
function cleanOldFiles() {
  try {
    const mainFolder = DriveApp.getFolderById(FOLDER_ID);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // This is a simplified version
    // You might want to implement more sophisticated cleaning logic
    
    console.log('Cleanup completed');
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}