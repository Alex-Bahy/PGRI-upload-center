# Setup Guide - PGRI Upload System

## Langkah Setup:

### 1. Buat Google Drive Folder
- Buat folder di Google Drive untuk menyimpan uploads
- Copy ID folder (bagian setelah `/folders/` di URL)

### 2. Buat Google Sheets
- Buat spreadsheet baru untuk log
- Copy ID spreadsheet dari URL

### 3. Setup Google Apps Script
1. Buka Google Apps Script: https://script.google.com
2. Buat project baru
3. Copy paste `code.gs`
4. Buat file HTML baru bernama `index` (tanpa .html)
5. Copy paste isi `index.html`

### 4. Update Configuration
Di `code.gs`, ganti:
```javascript
const FOLDER_ID = 'YOUR_GOOGLE_DRIVE_FOLDER_ID';
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
```

### 5. Deploy Web App
1. Klik Deploy > New Deployment
2. Type: Web app
3. Execute as: Me
4. Who has access: Anyone (atau sesuai kebutuhan)
5. Deploy

### 6. Share Link
Copy web app URL untuk dibagikan ke anggota PGRI

## Fitur:
- ✅ Upload foto/video dengan drag & drop
- ✅ Form caption terstruktur 5W+1H
- ✅ Auto organize folder berdasarkan tanggal
- ✅ Preview caption Instagram
- ✅ Log ke Google Sheets
- ✅ Responsive design

## Struktur Folder:
```
/2024
  /11-November
    /23-Saturday
      - file1.jpg
      - caption_file1.txt
      - file2.mp4
      - caption_file2.txt
```

## Optional:
- Aktifkan email notification di function `sendEmailNotification()`
- Setup trigger untuk cleanup otomatis bulanan