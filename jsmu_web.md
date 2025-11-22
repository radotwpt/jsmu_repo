## 3. Dashboard Manajemen (Berbasis Web)

Aplikasi web komprehensif untuk Super Admin dan Admin Proyek.

### 3.1. Manajemen Peran & Pengguna
* **Level Pengguna:** `Super Admin` (Akses penuh) dan `Admin Proyek` (Hanya dapat mengelola proyek yang ditugaskan padanya).
* **Manajemen Karyawan:** Admin dapat melakukan CRUD Karyawan (poin 3.3).

### 3.2. Manajemen Proyek
*(Utamanya oleh Super Admin)*
* CRUD Proyek, Manajemen Geofence (Koordinat + Radius), penugasan (security, danru, admin proyek), shift kerja (security, danru) dan Manajemen Pos Jaga.

### 3.3. Manajemen Karyawan
* CRUD data karyawan (Nama, NIP, Password, Kontak).
* **Penetapan Peran:** Admin dapat menetapkan peran karyawan mobile sebagai `Security` atau `Komandan Regu`.
* **Penugasan Proyek & Hirarki:**
    * Menugaskan karyawan (Security/Danru) ke Proyek tertentu.
    * Menetapkan relasi hirarki (Misal: Karyawan Security A, B, C melapor ke Komandan Regu X).

### 3.4. Manajemen Laporan (Report Management)
* **Tampilan Laporan:** Admin (sesuai hak akses proyeknya) hanya dapat melihat laporan di proyeknya.
* **Fitur Filter (Diperbarui):**
    * Admin dapat mem-filter laporan berdasarkan: Pembuat, Rentang Tanggal, Kondisi.
* **Detail Laporan:** Menampilkan detail (multi-foto, deskripsi) dan menyertakan data "[Nama Danru] dan [Nama Admin Proyek]".

### 3.5. Manajemen Absensi (Presence Management)
* Menampilkan data absensi dari **kedua peran** (Security dan Komandan Regu).
* Fitur filter (Proyek, Karyawan, Tanggal) dan ekspor data.
* Admin dapat melihat detail (termasuk foto selfie dan lokasi geotag).

### 3.6. Log Sinyal Darurat
* **Bukan Monitoring Real-time.** Notifikasi real-time *hanya* dikirim ke aplikasi Komandan Regu.
* **Fungsi:** Modul ini berfungsi sebagai **catatan/riwayat (log)** dari semua sinyal darurat yang pernah terkirim di sistem.
* **Data Log:** Mencatat siapa pengirim (Security), siapa penerima (Komandan Regu), proyek, waktu kejadian, dan koordinat GPS saat sinyal dikirim.