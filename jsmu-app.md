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
* **Real-time (Notifikasi):**

---

## 2. Aplikasi Mobile (Untuk Karyawan Lapangan)

Aplikasi ini memiliki dua mode fungsional berdasarkan peran pengguna yang login: **Security** atau **Komandan Regu (Danru)**. Aplikasi dirancang *offline-first* untuk fitur Absensi dan Pembuatan Laporan.

### 2.1. Autentikasi (Login) & Peran Pengguna
* **Login Utama:** Pengguna (Security maupun Danru) login menggunakan **NIP** dan **Kata Sandi**.
* **Validasi Peran:** Saat login (membutuhkan internet), server akan memvalidasi kredensial dan mengembalikan peran pengguna (`Security` atau `Komandan Regu`).
* **Tampilan Dinamis:** Aplikasi akan menampilkan menu dan fungsionalitas yang berbeda secara dinamis berdasarkan peran pengguna yang login.
* **Manajemen Sesi:** Menggunakan token untuk menjaga sesi login tetap aktif.

### 2.2. Fungsionalitas Pengguna: Security

Dashboard utama untuk Security menampilkan: Absensi, perizinan (izin, sakit, cuti), Buat Laporan, Riwayat Absensi 30 hari terakhir, Riwayat Laporan 30 hari terakhir, dan Tombol Darurat.

#### 2.2.1. Fitur Absensi (Masuk & Keluar)
* **Proses:** Pengguna mengambil **foto diri (selfie)** yang divalidasi **Geofence** (radius proyek), dan shift kerja yang ditentukan oleh super admin/admin.
* **Data:** Foto (dengan watermark: Nama, NIP, Proyek, Tanggal, Jam), **Geotag (Koordinat GPS)**, dan Tipe (Masuk/Keluar).
* **Offline-first:** Data absensi yang diambil saat offline akan disimpan di penyimpanan lokal dan diberi status "Menunggu Sinkronisasi". Data ini akan dikirim ke server secara otomatis saat koneksi pulih.
* **Tujuan Data:** Data absensi dikirim langsung ke server (tidak memerlukan persetujuan).

#### 2.2.2. Fitur Pembuatan Laporan
* **Formulir:** Meliputi Dropdown Pos(dinamis berdasarkan proyek ditugaskan), Kondisi (`Aman`, `Temuan`, `Insiden`), Deskripsi, dan **Lampiran Multi-Foto** (hanya dari kamera, dengan watermark).
* **Offline-first:** Laporan yang dibuat saat offline akan disimpan di penyimpanan lokal.

#### 2.2.3. Tombol Darurat (Panic Button)
* **Aksi:** Mengirimkan sinyal darurat (membutuhkan koneksi internet).
* **Tujuan Notifikasi (Sangat Penting):**
    1.  Setelah dikonfirmasi, aplikasi akan mengirimkan peringatan darurat secara **instan dan eksklusif** ke perangkat **Komandan Regu** yang ditugaskan di proyek tersebut.
    2.  Data yang dikirim: Nama Karyawan, Lokasi GPS terakhir.

#### 2.2.4. Riwayat Absensi & Laporan
* **Riwayat Absensi:** Menampilkan riwayat absensi pribadi (Masuk/Keluar) dengan status (Terkirim / Menunggu Sinkronisasi).
* **Riwayat Laporan:**
    * Menampilkan riwayat laporan pribadi.
    * Memiliki indikator status yang jelas: `Menunggu Sinkronisasi`, `Terkiirm`.
    * Data laporan di penyimpanan lokal akan dihapus otomatis setelah 30 hari.

### 2.3. Fungsionalitas Pengguna: Komandan Regu (Danru)

Dashboard utama untuk Danru menampilkan: Absensi, Perizinan (izin, sakit, cuti), Riwayat Absensi, dan **Notifikasi Darurat**.

#### 2.3.1. Fitur Absensi (Masuk & Keluar)
* **Identik** dengan fitur absensi milik Security (poin 2.2.1).
* Data absensi Danru juga dikirim langsung ke server.

#### 2.3.4. Modul Notifikasi Darurat
* **Penerima Sinyal:** Aplikasi Danru akan memiliki *listener* yang aktif untuk menerima sinyal darurat dari anggota tim Security-nya.
* **Aksi Saat Menerima:**
    * Memicu **alarm suara yang keras** dan notifikasi visual yang mendesak (bahkan jika aplikasi di background).
    * Menampilkan nama Security pengirim dan lokasi terakhir mereka di Peta.

#### 2.3.5. Riwayat Absensi (Pribadi) & notifikasi darurat
* Menampilkan riwayat absensi dan Darurat yang diterima.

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