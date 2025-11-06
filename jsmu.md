---
marp: false
---

# Spesifikasi Proyek: Aplikasi Manajemen Security (Revisi)

Dokumen ini berisi spesifikasi teknis dan fungsional untuk pembangunan Aplikasi Mobile bagi Karyawan Lapangan (Security dan Komandan Regu) dan Dashboard Manajemen berbasis Web.

- **Versi Dokumen:** 4.0
- **Tanggal Revisi:** 21 Oktober 2025

---

## 1. Tinjauan Umum & Teknologi

Proyek ini bertujuan untuk membangun sistem terintegrasi untuk memonitor, mengelola, dan mencatat aktivitas karyawan security, dengan alur persetujuan laporan berjenjang (Security ke Komandan Regu) dan kemampuan operasional *offline-first*.

### Tumpukan Teknologi (Technology Stack)
* **Aplikasi Mobile:** React Native
* **Backend & Dashboard Web:** PHP dengan Laravel
* **Database:** MySQL
* **Real-time (Notifikasi):** (Rekomendasi) Firebase Cloud Messaging (FCM) atau layanan serupa untuk *Panic Button*.

---

## 2. Aplikasi Mobile (Untuk Karyawan Lapangan)

Aplikasi ini memiliki dua mode fungsional berdasarkan peran pengguna yang login: **Security** atau **Komandan Regu (Danru)**. Aplikasi dirancang *offline-first* untuk fitur Absensi dan Pembuatan Laporan.

### 2.1. Autentikasi (Login) & Peran Pengguna
* **Login Utama:** Pengguna (Security maupun Danru) login menggunakan **NIP** dan **Kata Sandi**.
* **Validasi Peran:** Saat login (membutuhkan internet), server akan memvalidasi kredensial dan mengembalikan peran pengguna (`Security` atau `Komandan Regu`).
* **Tampilan Dinamis:** Aplikasi akan menampilkan menu dan fungsionalitas yang berbeda secara dinamis berdasarkan peran pengguna yang login.
* **Manajemen Sesi:** Menggunakan token untuk menjaga sesi login tetap aktif.

### 2.2. Fungsionalitas Pengguna: Security

Dashboard utama untuk Security menampilkan: Absensi, Buat Laporan, Riwayat Absensi, Riwayat Laporan, dan Tombol Darurat.

#### 2.2.1. Fitur Absensi (Masuk & Keluar)
* **Proses:** Pengguna mengambil **foto diri (selfie)** yang divalidasi **Geofence** (radius proyek).
* **Data:** Foto (dengan watermark: Nama, NIP, Proyek, Tanggal, Jam), **Geotag (Koordinat GPS)**, dan Tipe (Masuk/Keluar).
* **Offline-first:** Data absensi yang diambil saat offline akan disimpan di penyimpanan lokal dan diberi status "Menunggu Sinkronisasi". Data ini akan dikirim ke server secara otomatis saat koneksi pulih.
* **Tujuan Data:** Data absensi dikirim langsung ke server (tidak memerlukan persetujuan).

#### 2.2.2. Fitur Pembuatan Laporan
* **Formulir:** Meliputi Dropdown Pos, Kondisi (`Aman`, `Temuan`, `Insiden`), Deskripsi, dan **Lampiran Multi-Foto** (hanya dari kamera, dengan watermark).
* **Offline-first:** Laporan yang dibuat saat offline akan disimpan di penyimpanan lokal.
* **Alur Pengiriman Laporan (Sangat Penting):**
    1.  Saat pengguna "Kirim Laporan" (atau saat sinkronisasi otomatis berjalan), laporan **TIDAK** dikirim ke database utama.
    2.  Laporan dikirim ke server dengan status **"Menunggu Persetujuan Komandan Regu"**.
    3.  Laporan ini akan masuk ke antrian di aplikasi Komandan Regu yang bertugas di proyek tersebut.

#### 2.2.3. Tombol Darurat (Panic Button)
* **Aksi:** Mengirimkan sinyal darurat (membutuhkan koneksi internet).
* **Tujuan Notifikasi (Sangat Penting):**
    1.  Setelah dikonfirmasi, aplikasi akan mengirimkan peringatan darurat (via server/FCM) secara **instan dan eksklusif** ke perangkat **Komandan Regu** yang ditugaskan di proyek tersebut.
    2.  Sinyal ini **TIDAK** dikirim secara real-time ke Dashboard Web.
    3.  Data yang dikirim: Nama Karyawan, Lokasi GPS terakhir.

#### 2.2.4. Riwayat Absensi & Laporan
* **Riwayat Absensi:** Menampilkan riwayat absensi pribadi (Masuk/Keluar) dengan status (Terkirim / Menunggu Sinkronisasi).
* **Riwayat Laporan:**
    * Menampilkan riwayat laporan pribadi.
    * Memiliki indikator status yang jelas: `Menunggu Sinkronisasi`, `Menunggu Persetujuan Danru`, `Disetujui`, atau `Ditolak`.
    * Data laporan di penyimpanan lokal akan dihapus otomatis setelah 30 hari.

### 2.3. Fungsionalitas Pengguna: Komandan Regu (Danru)

Dashboard utama untuk Danru menampilkan: Absensi, **Persetujuan Laporan**, Buat Laporan (Pribadi), Riwayat Absensi, Riwayat Laporan, dan **Notifikasi Darurat**.

#### 2.3.1. Fitur Absensi (Masuk & Keluar)
* **Identik** dengan fitur absensi milik Security (poin 2.2.1).
* Data absensi Danru juga dikirim langsung ke server.

#### 2.3.2. Fitur Pembuatan Laporan (Pribadi)
* Danru juga dapat membuat laporan (Formulir identik dengan Security).
* **Alur Pengiriman:** Laporan yang dibuat oleh Danru **tidak memerlukan persetujuan** dan akan otomatis dikirim ke server dengan status "Disetujui".

#### 2.3.3. Modul Persetujuan Laporan (Fitur Inti Danru)
* **Tampilan:** Menampilkan daftar laporan dari anggota tim Security yang berstatus "Menunggu Persetujuan". (Membutuhkan koneksi internet untuk memuat daftar).
* **Aksi:** Danru dapat meninjau detail setiap laporan (termasuk multi-foto).
* **Opsi Persetujuan:**
    1.  **Setujui (Per Laporan):** Mengubah status laporan di server menjadi "Disetujui". Laporan ini kemudian akan terlihat oleh Admin Web.
    2.  **Tolak (Per Laporan):** Mengubah status laporan menjadi "Ditolak" (opsional: dapat disertai alasan).
    3.  **Setujui Semua:** Aksi massal untuk menyetujui semua laporan yang sedang ditinjau.

#### 2.3.4. Modul Notifikasi Darurat
* **Penerima Sinyal:** Aplikasi Danru akan memiliki *listener* yang aktif untuk menerima sinyal darurat (via push notification) dari anggota tim Security-nya.
* **Aksi Saat Menerima:**
    * Memicu **alarm suara yang keras** dan notifikasi visual yang mendesak (bahkan jika aplikasi di background).
    * Menampilkan nama Security pengirim dan lokasi terakhir mereka di Peta.

#### 2.3.5. Riwayat Absensi & Laporan (Pribadi)
* Menampilkan riwayat absensi dan laporan yang dibuat oleh Danru sendiri.

### 2.4. Deteksi Konektivitas & Sinkronisasi (Berlaku untuk Kedua Peran)

* **Pengecekan Awal Saat Masuk Dashboard:**
    * Saat pengguna berhasil login dan masuk ke Dashboard, aplikasi akan **langsung melakukan pengecekan ketersediaan internet**.
    * Status koneksi (Online/Offline) akan langsung ditampilkan secara visual (misalnya, *banner* di atas).
    * **Jika Online:** Aplikasi akan otomatis mengunduh data esensial terbaru (seperti daftar Pos Jaga untuk pelaporan, daftar anggota tim untuk Danru) dan memulai sinkronisasi data lokal (jika ada).
    * **Jika Offline:** Aplikasi akan memuat data dari penyimpanan lokal (jika tersedia) dan beroperasi dalam mode offline.
* **Detektor Konektivitas Global (Listener):**
    * Selain pengecekan awal, aplikasi memiliki *listener* konektivitas terpusat yang aktif selama aplikasi berjalan.
    * *Listener* ini mendeteksi perubahan status (misalnya, dari Offline ke Online) secara *real-time*.
* **Proses Sinkronisasi Otomatis:**
    * Ketika *listener* mendeteksi perubahan status dari Offline ke Online, aplikasi akan secara otomatis memulai proses antrian (queue) untuk mengunggah semua data (Absensi dan Laporan) yang berstatus "Menunggu Sinkronisasi" ke server sesuai alur yang ditentukan.

---

## 3. Dashboard Manajemen (Berbasis Web)

Aplikasi web komprehensif untuk Super Admin dan Admin Proyek.

### 3.1. Manajemen Peran & Pengguna
* **Level Pengguna:** `Super Admin` (Akses penuh) dan `Admin Proyek` (Hanya dapat mengelola proyek yang ditugaskan padanya).
* **Manajemen Karyawan:** Admin dapat melakukan CRUD Karyawan (poin 3.3).

### 3.2. Manajemen Proyek
*(Utamanya oleh Super Admin)*
* CRUD Proyek, Manajemen Geofence (Koordinat + Radius), dan Manajemen Pos Jaga.

### 3.3. Manajemen Karyawan
* CRUD data karyawan (Nama, NIP, Password, Kontak).
* **Penetapan Peran:** Admin dapat menetapkan peran karyawan mobile sebagai `Security` atau `Komandan Regu`.
* **Penugasan Proyek & Hirarki:**
    * Menugaskan karyawan (Security/Danru) ke Proyek tertentu.
    * Menetapkan relasi hirarki (Misal: Karyawan Security A, B, C melapor ke Komandan Regu X).

### 3.4. Manajemen Laporan (Report Management)
* **Tampilan Laporan:** Admin (sesuai hak akses proyeknya) hanya dapat melihat laporan yang telah **disetujui** oleh Komandan Regu.
* **Fitur Filter (Diperbarui):**
    * Admin dapat mem-filter laporan berdasarkan: Proyek, Rentang Tanggal, Kondisi.
    * **(Penting)** Super Admin (atau Admin Proyek) memiliki filter tambahan untuk melihat status laporan: `Disetujui`, `Menunggu Persetujuan Danru`, dan `Ditolak`, untuk kebutuhan audit.
* **Detail Laporan:** Menampilkan detail (multi-foto, deskripsi) dan menyertakan data "Disetujui oleh: [Nama Danru]".

### 3.5. Manajemen Absensi (Presence Management)
* Menampilkan data absensi dari **kedua peran** (Security dan Komandan Regu).
* Fitur filter (Proyek, Karyawan, Tanggal) dan ekspor data.
* Admin dapat melihat detail (termasuk foto selfie dan lokasi geotag).

### 3.6. Log Sinyal Darurat
* **Bukan Monitoring Real-time.** Notifikasi real-time *hanya* dikirim ke aplikasi Komandan Regu.
* **Fungsi:** Modul ini berfungsi sebagai **catatan/riwayat (log)** dari semua sinyal darurat yang pernah terkirim di sistem.
* **Data Log:** Mencatat siapa pengirim (Security), siapa penerima (Komandan Regu), proyek, waktu kejadian, dan koordinat GPS saat sinyal dikirim.