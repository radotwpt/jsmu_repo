-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 22 Nov 2025 pada 04.04
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_jsmu`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `attendances`
--

CREATE TABLE `attendances` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('Masuk','Keluar') NOT NULL,
  `photo_path` varchar(255) NOT NULL COMMENT 'Path foto selfie dengan watermark',
  `latitude` decimal(10,8) NOT NULL COMMENT 'Koordinat GPS saat absensi',
  `longitude` decimal(11,8) NOT NULL COMMENT 'Koordinat GPS saat absensi',
  `timestamp` datetime NOT NULL COMMENT 'Waktu saat absensi dilakukan',
  `sync_status` enum('Terkirim','Menunggu Sinkronisasi') NOT NULL DEFAULT 'Menunggu Sinkronisasi' COMMENT 'Status untuk fitur offline-first',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cutt-of`
--

CREATE TABLE `cutt-of` (
  `id` bigint(20) NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('Izin','Sakit','Cuti') NOT NULL,
  `description` text NOT NULL,
  `status` enum('Disetujui','Ditolak') NOT NULL,
  `rejected_reason` text NOT NULL,
  `approved_by` bigint(20) NOT NULL,
  `approve_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cut_off`
--

CREATE TABLE `cut_off` (
  `id` int(11) NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('Izin','Sakit','Cuti') NOT NULL,
  `description` text NOT NULL,
  `status` enum('Disetujui','Ditolak') NOT NULL,
  `rejected_reason` text NOT NULL,
  `approved_by` bigint(20) UNSIGNED NOT NULL,
  `approve_at` datetime NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `cut_off`
--

INSERT INTO `cut_off` (`id`, `user_id`, `type`, `description`, `status`, `rejected_reason`, `approved_by`, `approve_at`, `created_at`, `updated_at`) VALUES
(1, 4, 'Cuti', 'Izin cuti karena alasan keluarga', 'Disetujui', '', 3, '2025-11-16 14:43:10', '2025-11-16 14:43:10', '2025-11-16 14:43:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `emergency_signals`
--

CREATE TABLE `emergency_signals` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `sender_user_id` bigint(20) UNSIGNED NOT NULL COMMENT 'User (Security) yang mengirim sinyal',
  `receiver_user_id` bigint(20) UNSIGNED NOT NULL COMMENT 'User (Danru) yang dituju, ditentukan dari user_assignments',
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `latitude` decimal(10,8) NOT NULL COMMENT 'Koordinat GPS terakhir pengirim',
  `longitude` decimal(11,8) NOT NULL COMMENT 'Koordinat GPS terakhir pengirim',
  `signal_timestamp` datetime NOT NULL COMMENT 'Waktu sinyal dikirim',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `posts`
--

CREATE TABLE `posts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'Nama pos jaga',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `posts`
--

INSERT INTO `posts` (`id`, `project_id`, `name`, `created_at`, `updated_at`) VALUES
(5, 3, 'POS 1', '2025-11-20 03:02:05', '2025-11-20 03:02:05'),
(6, 3, 'POS 2', '2025-11-20 03:02:13', '2025-11-20 03:02:13'),
(7, 3, 'POS 3', '2025-11-20 03:02:17', '2025-11-20 03:02:17'),
(8, 4, 'POS 1', '2025-11-20 03:02:29', '2025-11-20 03:02:29'),
(9, 4, 'POS 2', '2025-11-20 03:02:34', '2025-11-20 03:02:34');

-- --------------------------------------------------------

--
-- Struktur dari tabel `projects`
--

CREATE TABLE `projects` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `latitude` decimal(10,8) NOT NULL COMMENT 'Latitude titik tengah geofence',
  `longitude` decimal(11,8) NOT NULL COMMENT 'Longitude titik tengah geofence',
  `radius` int(11) NOT NULL COMMENT 'Radius geofence dalam meter',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `projects`
--

INSERT INTO `projects` (`id`, `name`, `description`, `latitude`, `longitude`, `radius`, `created_at`, `updated_at`) VALUES
(3, 'Tes 1', 'testing project', -6.12828500, 106.90164260, 500, '2025-11-20 00:04:39', '2025-11-20 00:04:39'),
(4, 'Tes 2', 'project tes', -6.12828500, 106.90164260, 200, '2025-11-20 02:40:22', '2025-11-20 02:40:22');

-- --------------------------------------------------------

--
-- Struktur dari tabel `reports`
--

CREATE TABLE `reports` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL COMMENT 'User yang membuat laporan',
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `post_id` bigint(20) UNSIGNED DEFAULT NULL COMMENT 'Pos terkait laporan (dari dropdown)',
  `condition` enum('Aman','Temuan','Insiden') NOT NULL,
  `description` text NOT NULL,
  `status_sync` enum('Terkirim','Menunggu Sinkronisasi') NOT NULL DEFAULT 'Menunggu Sinkronisasi',
  `rejection_reason` text DEFAULT NULL COMMENT 'Alasan penolakan dari Danru',
  `approved_by_user_id` bigint(20) UNSIGNED DEFAULT NULL COMMENT 'ID Danru yang menyetujui',
  `approved_at` datetime DEFAULT NULL COMMENT 'Waktu persetujuan',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `report_attachments`
--

CREATE TABLE `report_attachments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `report_id` bigint(20) UNSIGNED NOT NULL,
  `photo_path` varchar(255) NOT NULL COMMENT 'Path foto lampiran dengan watermark',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `roles`
--

CREATE TABLE `roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL COMMENT 'Nama peran, misal: Security, Komandan Regu, Admin Proyek, Super Admin',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `roles`
--

INSERT INTO `roles` (`id`, `name`, `created_at`, `updated_at`) VALUES
(1, 'Super Admin', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(2, 'Admin Proyek', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(3, 'Komandan Regu', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(4, 'Security', '0000-00-00 00:00:00', '0000-00-00 00:00:00');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nip` varchar(255) NOT NULL COMMENT 'Nomor Induk Pegawai, digunakan untuk login',
  `password` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `contact` varchar(255) DEFAULT NULL COMMENT 'Nomor telepon/kontak pengguna',
  `role_id` int(10) UNSIGNED NOT NULL COMMENT 'Foreign key ke tabel roles',
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `nip`, `password`, `email`, `name`, `contact`, `role_id`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'SUPER_ADMIN_001', '$2y$10$ZylTXYrV8rYNt2iR1Yo.jO5RSrL2JHcWkrOCsUwD6.Em5u61J7g6K', 'super.admin@jsmu.com', 'Super Administrator', '081234567890', 1, NULL, '2025-11-16 14:43:10', '2025-11-16 14:43:10'),
(4, 'SECURITY_001', '$2a$10$8hx63Lxn.5idc5oDeiDBHe36nfMkCextxjK9BK1lFGSS3E0dDNkZC', 'security.001@jsmu.com', 'Security', '081234567893', 4, NULL, '2025-11-16 14:43:10', '2025-11-16 14:43:10'),
(6, '006', '$2b$10$j4QqOTG8Ytn89vxVxksju.ET.2IqU2eXEVTOQxay9.Sn9SPfhl/6W', 'radot@jsmu.com', 'Radot WPT', '082186419', 4, NULL, '2025-11-20 00:02:09', '2025-11-20 00:02:09'),
(7, '0061', '$2b$10$1kNSFAMf2vo.hXae595duOSk4Bl8DCaEBYbtbSMXBfzLAqkw3tBf.', 'adminp1@jsmu.com', 'admin p1', '13859013', 2, NULL, '2025-11-20 00:14:18', '2025-11-20 00:14:18'),
(9, '0062', '$2b$10$G6hYhKM/A9K6WEyxEhVCFuyf/ibJ.iHeOr9EqA.cc0TETSvfv5/aq', 'chokie@jsmu.com', 'chokie alief', '1479169', 3, NULL, '2025-11-20 00:17:28', '2025-11-20 00:17:28');

-- --------------------------------------------------------

--
-- Struktur dari tabel `user_assignments`
--

CREATE TABLE `user_assignments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL COMMENT 'User yang ditugaskan (Security atau Danru)',
  `project_id` bigint(20) UNSIGNED NOT NULL COMMENT 'Proyek tempat user ditugaskan',
  `reports_to_user_id` bigint(20) UNSIGNED DEFAULT NULL COMMENT 'ID dari Komandan Regu yang menjadi atasan langsung. NULL untuk Danru',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `user_assignments`
--

INSERT INTO `user_assignments` (`id`, `user_id`, `project_id`, `reports_to_user_id`, `created_at`, `updated_at`) VALUES
(5, 9, 3, NULL, '2025-11-20 00:44:17', '2025-11-20 00:44:17'),
(7, 9, 4, NULL, '2025-11-20 02:40:45', '2025-11-20 02:40:45'),
(8, 6, 4, 9, '2025-11-20 02:40:57', '2025-11-20 02:40:57'),
(9, 4, 4, 9, '2025-11-20 03:03:11', '2025-11-20 03:03:11');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `attendances`
--
ALTER TABLE `attendances`
  ADD PRIMARY KEY (`id`),
  ADD KEY `attendances_user_id_foreign` (`user_id`),
  ADD KEY `attendances_project_id_foreign` (`project_id`);

--
-- Indeks untuk tabel `cutt-of`
--
ALTER TABLE `cutt-of`
  ADD PRIMARY KEY (`id`),
  ADD KEY `foreign_user_id` (`user_id`);

--
-- Indeks untuk tabel `cut_off`
--
ALTER TABLE `cut_off`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indeks untuk tabel `emergency_signals`
--
ALTER TABLE `emergency_signals`
  ADD PRIMARY KEY (`id`),
  ADD KEY `emergency_signals_sender_user_id_foreign` (`sender_user_id`),
  ADD KEY `emergency_signals_receiver_user_id_foreign` (`receiver_user_id`),
  ADD KEY `emergency_signals_project_id_foreign` (`project_id`);

--
-- Indeks untuk tabel `posts`
--
ALTER TABLE `posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `posts_project_id_foreign` (`project_id`);

--
-- Indeks untuk tabel `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reports_user_id_foreign` (`user_id`),
  ADD KEY `reports_project_id_foreign` (`project_id`),
  ADD KEY `reports_post_id_foreign` (`post_id`),
  ADD KEY `reports_approved_by_user_id_foreign` (`approved_by_user_id`);

--
-- Indeks untuk tabel `report_attachments`
--
ALTER TABLE `report_attachments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `report_attachments_report_id_foreign` (`report_id`);

--
-- Indeks untuk tabel `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `roles_name_unique` (`name`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `name_2` (`name`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_nip_unique` (`nip`),
  ADD UNIQUE KEY `nip` (`nip`),
  ADD UNIQUE KEY `nip_2` (`nip`),
  ADD KEY `users_role_id_foreign` (`role_id`);

--
-- Indeks untuk tabel `user_assignments`
--
ALTER TABLE `user_assignments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_assignments_user_project_unique` (`user_id`,`project_id`),
  ADD KEY `user_assignments_project_id_foreign` (`project_id`),
  ADD KEY `user_assignments_reports_to_user_id_foreign` (`reports_to_user_id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `attendances`
--
ALTER TABLE `attendances`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `cutt-of`
--
ALTER TABLE `cutt-of`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `cut_off`
--
ALTER TABLE `cut_off`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `emergency_signals`
--
ALTER TABLE `emergency_signals`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `posts`
--
ALTER TABLE `posts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `projects`
--
ALTER TABLE `projects`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `reports`
--
ALTER TABLE `reports`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `report_attachments`
--
ALTER TABLE `report_attachments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `user_assignments`
--
ALTER TABLE `user_assignments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `attendances`
--
ALTER TABLE `attendances`
  ADD CONSTRAINT `attendances_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendances_ibfk_4` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `cut_off`
--
ALTER TABLE `cut_off`
  ADD CONSTRAINT `cut_off_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `emergency_signals`
--
ALTER TABLE `emergency_signals`
  ADD CONSTRAINT `emergency_signals_ibfk_1` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `emergency_signals_ibfk_2` FOREIGN KEY (`receiver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `emergency_signals_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `posts`
--
ALTER TABLE `posts`
  ADD CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_4` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `reports_ibfk_5` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `reports_ibfk_6` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `reports_ibfk_7` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `report_attachments`
--
ALTER TABLE `report_attachments`
  ADD CONSTRAINT `report_attachments_report_id_foreign` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `user_assignments`
--
ALTER TABLE `user_assignments`
  ADD CONSTRAINT `user_assignments_ibfk_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `user_assignments_ibfk_4` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `user_assignments_ibfk_5` FOREIGN KEY (`reports_to_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
