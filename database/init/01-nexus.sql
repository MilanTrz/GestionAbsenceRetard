-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : ven. 20 mars 2026 à 12:05
-- Version du serveur : 10.11.14-MariaDB-0ubuntu0.24.04.1
-- Version de PHP : 8.3.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `nexus`
--

-- --------------------------------------------------------

--
-- Structure de la table `ABSENCE`
--

CREATE TABLE `ABSENCE` (
  `ID` int(11) NOT NULL,
  `ID_ETUDIANT` int(11) NOT NULL,
  `JUSTIFIEE` bit(1) NOT NULL DEFAULT b'0',
  `DATE_SAISIE` timestamp NULL DEFAULT current_timestamp(),
  `SAISIE_PAR` varchar(45) DEFAULT NULL,
  `MOTIF` varchar(45) DEFAULT NULL,
  `DEBUT_ABSENCE` timestamp NULL DEFAULT NULL,
  `FIN_ABSENCE` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ABSENCE`
--

INSERT INTO `ABSENCE` (`ID`, `ID_ETUDIANT`, `JUSTIFIEE`, `DATE_SAISIE`, `SAISIE_PAR`, `MOTIF`, `DEBUT_ABSENCE`, `FIN_ABSENCE`) VALUES
(123, 62, b'0', '2026-01-12 22:17:08', 'Pierre Dubois', 'Grippe espagnole', '2026-02-01 07:00:00', '2026-02-01 09:00:00'),
(124, 63, b'0', '2026-01-12 22:17:08', 'Pierre Dubois', 'Maladie', '2026-02-01 09:00:00', '2026-02-01 11:00:00'),
(125, 64, b'0', '2026-01-12 22:17:08', 'Pierre Dubois', 'Grippe espagnole', '2026-02-01 12:00:00', '2026-02-01 14:00:00'),
(126, 65, b'0', '2026-01-12 22:17:08', 'Pierre Dubois', 'Rendez-vous', '2026-02-01 14:00:00', '2026-02-01 16:00:00'),
(127, 62, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', '2026-02-02 07:00:00', '2026-02-02 09:00:00'),
(128, 63, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', '2026-02-01 07:00:00', '2026-02-01 09:00:00'),
(129, 64, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', '2026-02-01 07:00:00', '2026-02-01 09:00:00'),
(130, 65, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Réveil tardif', '2026-02-01 09:00:00', '2026-02-01 11:00:00'),
(131, 66, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', '2026-02-01 09:00:00', '2026-02-01 11:00:00'),
(132, 67, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Rendez-vous médical', '2026-02-01 12:00:00', '2026-02-01 14:00:00'),
(133, 68, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', '2026-02-01 14:00:00', '2026-02-01 16:00:00'),
(134, 69, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', '2026-02-02 07:00:00', '2026-02-02 09:00:00'),
(135, 70, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', '2026-02-02 09:00:00', '2026-02-02 11:00:00'),
(136, 71, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', '2026-02-02 07:00:00', '2026-02-02 09:00:00'),
(137, 72, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', '2026-02-08 07:00:00', '2026-02-08 09:00:00'),
(138, 73, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Retard bus', '2026-02-08 09:00:00', '2026-02-08 11:00:00'),
(139, 74, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', '2026-02-08 12:00:00', '2026-02-08 14:00:00'),
(140, 75, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', '2026-02-08 14:00:00', '2026-02-08 16:00:00'),
(141, 76, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', '2026-02-09 07:00:00', '2026-02-09 09:00:00'),
(142, 77, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', '2026-02-09 09:00:00', '2026-02-09 11:00:00'),
(143, 78, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', '2026-02-01 07:00:00', '2026-02-01 09:00:00'),
(144, 79, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'panne métro', '2026-02-02 07:00:00', '2026-02-02 17:00:00'),
(145, 80, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', '2026-02-01 12:00:00', '2026-02-01 14:00:00'),
(146, 81, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', '2026-02-01 14:00:00', '2026-02-01 16:00:00'),
(147, 62, b'0', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', '2026-02-03 07:00:00', '2026-02-03 09:00:00'),
(148, 82, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Maladie', '2026-02-01 07:00:00', '2026-02-01 09:00:00'),
(149, 83, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Raison médicale', '2026-02-01 09:00:00', '2026-02-01 11:00:00'),
(150, 84, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Absence injustifiée', '2026-02-01 12:00:00', '2026-02-01 14:00:00'),
(151, 85, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Transport en retard', '2026-02-01 14:00:00', '2026-02-01 16:00:00'),
(152, 86, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Personnel', '2026-02-02 07:00:00', '2026-02-02 09:00:00'),
(153, 87, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Rendez-vous', '2026-02-02 09:00:00', '2026-02-02 11:00:00'),
(154, 88, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Sans motif', '2026-02-01 07:00:00', '2026-02-01 09:00:00'),
(155, 89, b'0', '2026-01-13 08:30:00', 'Jean Dujardin', 'Maladie', '2026-02-01 09:00:00', '2026-02-01 11:00:00'),
(156, 74, b'0', '2026-01-13 09:00:00', 'Jean Dujardin', 'Réveil tardif', '2026-02-01 12:00:00', '2026-02-01 14:00:00'),
(157, 75, b'0', '2026-01-13 09:00:00', 'Jean Dujardin', 'Raison familiale', '2026-02-01 14:00:00', '2026-02-01 16:00:00'),
(158, 76, b'0', '2026-01-13 09:00:00', 'Jean Dujardin', 'Maladie', '2026-02-02 07:00:00', '2026-02-02 09:00:00'),
(159, 77, b'0', '2026-01-13 09:00:00', 'Jean Dujardin', 'Problème de transport', '2026-02-02 09:00:00', '2026-02-02 11:00:00'),
(160, 78, b'0', '2026-01-13 09:00:00', 'Jean Dujardin', 'Absence sans justification', '2026-02-02 07:00:00', '2026-02-02 09:00:00'),
(161, 79, b'1', '2026-01-13 09:00:00', 'Jean Dujardin', 'Raison médicale', '2026-02-03 07:00:00', '2026-02-03 11:00:00'),
(162, 80, b'0', '2026-01-13 09:30:00', 'Jean Dujardin', 'Maladie', '2026-02-02 12:00:00', '2026-02-02 14:00:00'),
(163, 81, b'0', '2026-01-13 09:30:00', 'Jean Dujardin', 'Bus en retard', '2026-02-02 14:00:00', '2026-02-02 16:00:00'),
(166, 79, b'0', '2026-02-02 23:00:00', '12537184', 'Maladie', '2026-02-04 10:00:00', '2026-02-04 16:00:00'),
(167, 79, b'0', '2026-01-01 09:06:34', '12537184', 'Maladie', '2026-01-01 06:00:00', '2026-01-01 16:00:00'),
(200, 100, b'0', '2026-01-20 09:00:00', 'Pierre Dubois', 'Maladie', '2026-01-20 07:00:00', '2026-01-20 09:00:00'),
(201, 100, b'0', '2026-01-22 13:00:00', 'Pierre Dubois', 'Absence injustifiée', '2026-01-22 12:00:00', '2026-01-22 14:00:00'),
(202, 100, b'0', '2026-01-27 08:00:00', 'Pierre Dubois', 'Problème personnel', '2026-01-27 07:00:00', '2026-01-27 09:00:00'),
(203, 100, b'0', '2026-02-01 14:00:00', 'Pierre Dubois', 'Raison médicale', '2026-02-01 13:00:00', '2026-02-01 15:00:00'),
(204, 82, b'0', '2026-02-04 12:07:07', 'TON_PERE', 'TRANSPORT', '2026-04-15 11:05:49', '2026-05-20 11:05:49'),
(205, 101, b'0', '2025-10-06 10:00:00', 'Secretaire', 'Transport', '2025-10-06 06:00:00', '2025-10-06 08:00:00'),
(206, 103, b'1', '2025-10-13 11:00:00', 'Secretaire', 'Rendez-vous médical', '2025-10-13 06:00:00', '2025-10-13 08:00:00'),
(207, 105, b'0', '2025-10-20 10:30:00', 'Secretaire', 'Maladie', '2025-10-20 06:00:00', '2025-10-20 08:00:00'),
(208, 107, b'0', '2025-10-27 15:30:00', 'Secretaire', 'Non justifiée', '2025-10-27 07:00:00', '2025-10-27 09:00:00'),
(209, 109, b'1', '2025-11-03 10:00:00', 'Jean Dujardin', 'Raison familiale', '2025-11-03 07:00:00', '2025-11-03 09:00:00'),
(210, 111, b'0', '2025-10-06 10:30:00', 'Jean Dujardin', 'Retard transport', '2025-10-06 08:00:00', '2025-10-06 10:00:00'),
(211, 113, b'0', '2025-10-13 10:30:00', 'Jean Dujardin', 'Non justifiée', '2025-10-13 08:00:00', '2025-10-13 10:00:00'),
(212, 115, b'1', '2025-10-20 15:00:00', 'Secretaire', 'Rendez-vous', '2025-10-20 08:00:00', '2025-10-20 10:00:00'),
(213, 117, b'0', '2025-10-27 11:00:00', 'Secretaire', 'Maladie', '2025-10-27 09:00:00', '2025-10-27 11:00:00'),
(214, 119, b'1', '2025-11-03 11:30:00', 'Secretaire', 'Raison médicale', '2025-11-03 09:00:00', '2025-11-03 11:00:00'),
(215, 121, b'0', '2025-10-08 10:30:00', 'Secretaire', 'Transport', '2025-10-08 06:00:00', '2025-10-08 08:00:00'),
(216, 123, b'0', '2025-10-15 14:30:00', 'Secretaire', 'Non justifiée', '2025-10-15 06:00:00', '2025-10-15 08:00:00'),
(217, 125, b'1', '2025-10-22 10:00:00', 'Secretaire', 'Rendez-vous', '2025-10-22 06:00:00', '2025-10-22 08:00:00'),
(218, 127, b'0', '2025-10-29 11:30:00', 'Secretaire', 'Maladie', '2025-10-29 07:00:00', '2025-10-29 09:00:00'),
(219, 129, b'0', '2025-11-05 11:30:00', 'Secretaire', 'Transport', '2025-11-05 07:00:00', '2025-11-05 09:00:00'),
(220, 131, b'1', '2025-10-08 14:30:00', 'Secretaire', 'Raison médicale', '2025-10-08 08:00:00', '2025-10-08 10:00:00'),
(221, 133, b'0', '2025-10-15 10:00:00', 'Secretaire', 'Absence injustifiée', '2025-10-15 08:00:00', '2025-10-15 10:00:00'),
(222, 135, b'1', '2025-10-22 11:00:00', 'Secretaire', 'Rendez-vous médical', '2025-10-22 08:00:00', '2025-10-22 10:00:00'),
(223, 137, b'0', '2025-10-29 11:30:00', 'Secretaire', 'Transport', '2025-10-29 09:00:00', '2025-10-29 11:00:00'),
(224, 139, b'0', '2025-11-05 15:30:00', 'Secretaire', 'Non justifiée', '2025-11-05 09:00:00', '2025-11-05 11:00:00'),
(225, 141, b'1', '2025-10-09 09:00:00', 'Secretaire', 'Raison familiale', '2025-10-09 06:00:00', '2025-10-09 08:00:00'),
(226, 143, b'0', '2025-10-16 10:30:00', 'Secretaire', 'Maladie', '2025-10-16 06:00:00', '2025-10-16 08:00:00'),
(227, 145, b'0', '2025-10-23 10:30:00', 'Secretaire', 'Transport', '2025-10-23 06:00:00', '2025-10-23 08:00:00'),
(228, 147, b'1', '2025-10-30 16:00:00', 'Secretaire', 'Rendez-vous', '2025-10-30 07:00:00', '2025-10-30 09:00:00'),
(229, 149, b'0', '2025-11-06 11:00:00', 'Secretaire', 'Absence injustifiée', '2025-11-06 07:00:00', '2025-11-06 09:00:00'),
(230, 151, b'0', '2025-10-09 10:30:00', 'Secretaire', 'Transport', '2025-10-09 08:00:00', '2025-10-09 10:00:00'),
(231, 153, b'1', '2025-10-16 14:30:00', 'Secretaire', 'Raison médicale', '2025-10-16 08:00:00', '2025-10-16 10:00:00'),
(232, 155, b'0', '2025-10-23 10:00:00', 'Secretaire', 'Maladie', '2025-10-23 08:00:00', '2025-10-23 10:00:00'),
(233, 157, b'0', '2025-10-30 11:30:00', 'Secretaire', 'Non justifiée', '2025-10-30 09:00:00', '2025-10-30 11:00:00'),
(234, 159, b'1', '2025-11-06 12:00:00', 'Secretaire', 'Rendez-vous médical', '2025-11-06 09:00:00', '2025-11-06 11:00:00'),
(235, 161, b'0', '2025-10-10 10:30:00', 'Secretaire', 'Transport', '2025-10-10 06:00:00', '2025-10-10 08:00:00'),
(236, 163, b'0', '2025-10-17 14:30:00', 'Secretaire', 'Absence injustifiée', '2025-10-17 06:00:00', '2025-10-17 08:00:00'),
(237, 165, b'1', '2025-10-24 10:00:00', 'Secretaire', 'Raison familiale', '2025-10-24 06:00:00', '2025-10-24 08:00:00'),
(238, 167, b'0', '2025-10-31 11:30:00', 'Secretaire', 'Maladie', '2025-10-31 07:00:00', '2025-10-31 09:00:00'),
(239, 169, b'0', '2025-11-07 11:30:00', 'Secretaire', 'Transport', '2025-11-07 07:00:00', '2025-11-07 09:00:00'),
(240, 171, b'1', '2025-10-10 14:30:00', 'Secretaire', 'Rendez-vous', '2025-10-10 08:00:00', '2025-10-10 10:00:00'),
(241, 173, b'0', '2025-10-17 10:00:00', 'Secretaire', 'Non justifiée', '2025-10-17 08:00:00', '2025-10-17 10:00:00'),
(242, 175, b'0', '2025-10-24 10:30:00', 'Secretaire', 'Absence injustifiée', '2025-10-24 08:00:00', '2025-10-24 10:00:00'),
(243, 177, b'1', '2025-10-31 12:00:00', 'Secretaire', 'Raison médicale', '2025-10-31 09:00:00', '2025-10-31 11:00:00'),
(244, 179, b'0', '2025-11-07 11:30:00', 'Secretaire', 'Transport', '2025-11-07 09:00:00', '2025-11-07 11:00:00'),
(245, 102, b'0', '2026-03-02 11:00:00', 'Secretaire', 'Non justifiée', '2026-03-02 07:00:00', '2026-03-02 09:00:00'),
(246, 104, b'1', '2026-03-09 12:00:00', 'Secretaire', 'Rendez-vous médical', '2026-03-09 07:00:00', '2026-03-09 09:00:00'),
(247, 106, b'0', '2026-03-16 11:30:00', 'Secretaire', 'Maladie', '2026-03-16 07:00:00', '2026-03-16 09:00:00'),
(248, 108, b'0', '2026-03-23 15:30:00', 'Secretaire', 'Transport', '2026-03-23 07:00:00', '2026-03-23 09:00:00'),
(249, 110, b'1', '2026-03-30 09:00:00', 'Jean Dujardin', 'Raison familiale', '2026-03-30 06:00:00', '2026-03-30 08:00:00'),
(250, 112, b'0', '2026-03-02 11:30:00', 'Jean Dujardin', 'Non justifiée', '2026-03-02 09:00:00', '2026-03-02 11:00:00'),
(251, 114, b'0', '2026-03-09 11:30:00', 'Jean Dujardin', 'Maladie', '2026-03-09 09:00:00', '2026-03-09 11:00:00'),
(252, 116, b'1', '2026-03-16 16:00:00', 'Secretaire', 'Rendez-vous', '2026-03-16 09:00:00', '2026-03-16 11:00:00'),
(253, 118, b'0', '2026-03-23 11:00:00', 'Secretaire', 'Transport', '2026-03-23 09:00:00', '2026-03-23 11:00:00'),
(254, 120, b'1', '2026-03-30 10:30:00', 'Secretaire', 'Raison médicale', '2026-03-30 08:00:00', '2026-03-30 10:00:00'),
(255, 122, b'0', '2026-03-04 11:30:00', 'Secretaire', 'Non justifiée', '2026-03-04 07:00:00', '2026-03-04 09:00:00'),
(256, 124, b'0', '2026-03-11 15:30:00', 'Secretaire', 'Transport', '2026-03-11 07:00:00', '2026-03-11 09:00:00'),
(257, 126, b'1', '2026-03-18 11:00:00', 'Secretaire', 'Rendez-vous', '2026-03-18 07:00:00', '2026-03-18 09:00:00'),
(258, 128, b'0', '2026-03-25 11:30:00', 'Secretaire', 'Maladie', '2026-03-25 07:00:00', '2026-03-25 09:00:00'),
(259, 130, b'0', '2026-04-01 10:30:00', 'Secretaire', 'Transport', '2026-04-01 06:00:00', '2026-04-01 08:00:00'),
(260, 132, b'1', '2026-03-04 15:30:00', 'Secretaire', 'Raison médicale', '2026-03-04 09:00:00', '2026-03-04 11:00:00'),
(261, 134, b'0', '2026-03-11 11:00:00', 'Secretaire', 'Absence injustifiée', '2026-03-11 09:00:00', '2026-03-11 11:00:00'),
(262, 136, b'1', '2026-03-18 12:00:00', 'Secretaire', 'Rendez-vous médical', '2026-03-18 09:00:00', '2026-03-18 11:00:00'),
(263, 138, b'0', '2026-03-25 11:30:00', 'Secretaire', 'Transport', '2026-03-25 09:00:00', '2026-03-25 11:00:00'),
(264, 140, b'0', '2026-04-01 14:30:00', 'Secretaire', 'Non justifiée', '2026-04-01 08:00:00', '2026-04-01 10:00:00'),
(265, 142, b'1', '2026-03-05 10:00:00', 'Secretaire', 'Raison familiale', '2026-03-05 07:00:00', '2026-03-05 09:00:00'),
(266, 144, b'0', '2026-03-12 11:30:00', 'Secretaire', 'Maladie', '2026-03-12 07:00:00', '2026-03-12 09:00:00'),
(267, 146, b'0', '2026-03-19 11:30:00', 'Secretaire', 'Transport', '2026-03-19 07:00:00', '2026-03-19 09:00:00'),
(268, 148, b'1', '2026-03-26 16:00:00', 'Secretaire', 'Rendez-vous', '2026-03-26 07:00:00', '2026-03-26 09:00:00'),
(269, 150, b'0', '2026-04-02 10:00:00', 'Secretaire', 'Absence injustifiée', '2026-04-02 06:00:00', '2026-04-02 08:00:00'),
(270, 152, b'0', '2026-03-05 11:30:00', 'Secretaire', 'Transport', '2026-03-05 09:00:00', '2026-03-05 11:00:00'),
(271, 154, b'1', '2026-03-12 15:30:00', 'Secretaire', 'Raison médicale', '2026-03-12 09:00:00', '2026-03-12 11:00:00'),
(272, 156, b'0', '2026-03-19 11:00:00', 'Secretaire', 'Maladie', '2026-03-19 09:00:00', '2026-03-19 11:00:00'),
(273, 158, b'0', '2026-03-26 11:30:00', 'Secretaire', 'Non justifiée', '2026-03-26 09:00:00', '2026-03-26 11:00:00'),
(274, 160, b'1', '2026-04-02 11:00:00', 'Secretaire', 'Rendez-vous médical', '2026-04-02 08:00:00', '2026-04-02 10:00:00'),
(275, 162, b'0', '2026-03-06 11:30:00', 'Secretaire', 'Transport', '2026-03-06 07:00:00', '2026-03-06 09:00:00'),
(276, 164, b'0', '2026-03-13 15:30:00', 'Secretaire', 'Absence injustifiée', '2026-03-13 07:00:00', '2026-03-13 09:00:00'),
(277, 166, b'1', '2026-03-20 11:00:00', 'Secretaire', 'Raison familiale', '2026-03-20 07:00:00', '2026-03-20 09:00:00'),
(278, 168, b'0', '2026-03-27 11:30:00', 'Secretaire', 'Maladie', '2026-03-27 07:00:00', '2026-03-27 09:00:00'),
(279, 170, b'0', '2026-04-03 10:30:00', 'Secretaire', 'Transport', '2026-04-03 06:00:00', '2026-04-03 08:00:00'),
(280, 172, b'1', '2026-03-06 15:30:00', 'Secretaire', 'Rendez-vous', '2026-03-06 09:00:00', '2026-03-06 11:00:00'),
(281, 174, b'0', '2026-03-13 11:00:00', 'Secretaire', 'Non justifiée', '2026-03-13 09:00:00', '2026-03-13 11:00:00'),
(282, 176, b'0', '2026-03-20 11:30:00', 'Secretaire', 'Absence injustifiée', '2026-03-20 09:00:00', '2026-03-20 11:00:00'),
(283, 178, b'1', '2026-03-27 12:00:00', 'Secretaire', 'Raison médicale', '2026-03-27 09:00:00', '2026-03-27 11:00:00'),
(284, 180, b'0', '2026-04-03 10:30:00', 'Secretaire', 'Transport', '2026-04-03 08:00:00', '2026-04-03 10:00:00'),
(500, 62, b'1', '2026-02-08 09:00:00', 'Admin Import', 'Maladie', '2026-02-08 07:00:00', '2026-02-08 09:00:00'),
(501, 63, b'1', '2026-02-08 09:00:00', 'Admin Import', 'Rendez-vous médical', '2026-02-08 13:00:00', '2026-02-08 15:00:00'),
(502, 64, b'1', '2026-02-08 09:00:00', 'Admin Import', 'Transport', '2026-02-09 07:00:00', '2026-02-09 11:00:00'),
(503, 148, b'0', '2026-02-10 15:48:20', 'secretary', '', NULL, NULL),
(504, 148, b'0', '2026-02-10 15:48:22', 'secretary', '', NULL, NULL),
(505, 127, b'0', '2026-02-10 15:49:55', 'secretary', 'test', '2026-02-10 15:49:00', '2026-02-10 16:49:00'),
(506, 148, b'0', '2026-02-12 15:41:10', 'secretary', '', '2026-02-12 16:41:00', '2026-02-12 17:41:00'),
(507, 148, b'0', '2026-02-12 20:35:47', 'secretary', '', NULL, NULL),
(508, 122, b'0', '2026-02-12 20:36:20', 'secretary', '', NULL, NULL),
(509, 148, b'0', '2026-02-13 08:23:11', 'secretary', 'transport', NULL, NULL),
(510, 127, b'0', '2026-02-13 08:56:42', 'secretary', 'test', NULL, NULL),
(511, 90, b'0', '2026-03-20 08:55:18', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(512, 90, b'0', '2026-03-20 08:55:24', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(513, 90, b'0', '2026-03-20 08:58:16', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(514, 62, b'0', '2026-03-20 08:58:29', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(515, 62, b'0', '2026-03-20 09:41:20', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(516, 62, b'0', '2026-03-20 09:45:13', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(517, 62, b'0', '2026-03-20 09:45:28', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(518, 181, b'0', '2026-03-20 09:45:41', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(519, 62, b'0', '2026-03-20 09:45:41', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(520, 182, b'0', '2026-03-20 09:45:41', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(521, 62, b'0', '2026-03-20 09:48:04', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(522, 62, b'0', '2026-03-20 09:48:08', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(523, 62, b'0', '2026-03-20 09:48:22', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(524, 182, b'0', '2026-03-20 09:48:22', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(525, 181, b'0', '2026-03-20 09:48:22', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(526, 62, b'0', '2026-03-20 09:54:06', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(527, 62, b'0', '2026-03-20 10:09:19', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(528, 62, b'0', '2026-03-20 10:10:58', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(529, 182, b'0', '2026-03-20 10:10:58', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(530, 181, b'0', '2026-03-20 10:10:58', 'enseignant', NULL, '2026-02-07 12:00:00', '2026-02-07 14:00:00'),
(531, 62, b'0', '2026-03-20 10:14:10', 'enseignant', NULL, '2026-02-08 12:00:00', '2026-02-08 14:00:00'),
(532, 181, b'0', '2026-03-20 10:14:15', 'enseignant', NULL, '2026-02-08 12:00:00', '2026-02-08 14:00:00'),
(533, 65, b'0', '2026-03-20 10:17:10', 'enseignant', NULL, '2026-02-08 09:00:00', '2026-02-08 11:00:00'),
(535, 65, b'0', '2026-03-20 10:38:14', 'enseignant', NULL, '2026-02-08 14:00:00', '2026-02-08 16:00:00'),
(536, 64, b'0', '2026-03-20 10:38:14', 'enseignant', NULL, '2026-02-08 14:00:00', '2026-02-08 16:00:00');

-- --------------------------------------------------------

--
-- Structure de la table `ANNEE_FORMATION`
--

CREATE TABLE `ANNEE_FORMATION` (
  `ID` int(11) NOT NULL,
  `ID_FORMATION` int(11) NOT NULL,
  `NUMERO_ANNEE` int(11) DEFAULT NULL,
  `NOM` varchar(35) DEFAULT NULL,
  `ANNEE_UNIVERSITAIRE` varchar(100) DEFAULT NULL,
  `ID_RESPONSABLE_ANNEE` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ANNEE_FORMATION`
--

INSERT INTO `ANNEE_FORMATION` (`ID`, `ID_FORMATION`, `NUMERO_ANNEE`, `NOM`, `ANNEE_UNIVERSITAIRE`, `ID_RESPONSABLE_ANNEE`) VALUES
(1, 1, 1, 'L1 Informatique', '2025', 1),
(2, 1, 2, 'L2 Informatique', '2025', 1),
(3, 1, 3, 'L3 Informatique', '2025', 1),
(4, 2, 1, 'M1 Informatique', '2025', 4),
(5, 2, 2, 'M2 Informatique', '2025', 4);

-- --------------------------------------------------------

--
-- Structure de la table `CONTACT_URGENCE`
--

CREATE TABLE `CONTACT_URGENCE` (
  `ID` int(11) NOT NULL,
  `ID_ETUDIANT` int(11) DEFAULT NULL,
  `NOM` varchar(35) DEFAULT NULL,
  `PRENOM` varchar(35) DEFAULT NULL,
  `RELATION` varchar(35) DEFAULT NULL,
  `TELEPHONE` varchar(35) DEFAULT NULL,
  `EMAIL` varchar(35) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `CONTACT_URGENCE`
--

INSERT INTO `CONTACT_URGENCE` (`ID`, `ID_ETUDIANT`, `NOM`, `PRENOM`, `RELATION`, `TELEPHONE`, `EMAIL`) VALUES
(10, 12537184, 'BOB', NULL, 'kdo', 'lpzd', 'dzpaodk'),
(11, 12537184, 'feur', NULL, 'papa', '04551213', 'dzazd5@');

-- --------------------------------------------------------

--
-- Structure de la table `COURS`
--

CREATE TABLE `COURS` (
  `ID` int(11) NOT NULL,
  `ID_ENSEIGNANT` int(11) DEFAULT NULL,
  `CODE_COURS` int(11) DEFAULT NULL,
  `INTITULE` varchar(55) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `COURS`
--

INSERT INTO `COURS` (`ID`, `ID_ENSEIGNANT`, `CODE_COURS`, `INTITULE`) VALUES
(25, 17, 1, 'Initiation Algorithmique'),
(26, 17, 2, 'Developpement efficace algorithmique'),
(27, 17, 3, 'qualité algorithmique'),
(29, 18, 4, 'Modelisation BDD'),
(30, 18, 5, 'Initiation SQL'),
(31, 18, 6, 'PLSQL'),
(32, 19, 7, 'Initiation développement web'),
(33, 19, 8, 'complément web'),
(34, 19, 9, 'Angular');

-- --------------------------------------------------------

--
-- Structure de la table `ENSEIGNANT`
--

CREATE TABLE `ENSEIGNANT` (
  `ID` int(11) NOT NULL,
  `ID_UTILISATEUR` varchar(68) NOT NULL,
  `DOMAINE` varchar(85) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ENSEIGNANT`
--

INSERT INTO `ENSEIGNANT` (`ID`, `ID_UTILISATEUR`, `DOMAINE`) VALUES
(17, '124598390', 'Algorithmique'),
(18, '124598391', 'Bases_de_donnees'),
(19, '124598410', 'Developpement_Web'),
(20, '124598411', 'Programmation'),
(21, '124598412', 'Reseaux'),
(22, '124598413', 'Systemes'),
(23, '1002', 'Informatique'),
(24, '12800002', 'Mathématiques'),
(25, '12900002', 'Mathématiques');

-- --------------------------------------------------------

--
-- Structure de la table `ETUDIANT`
--

CREATE TABLE `ETUDIANT` (
  `ID` int(11) NOT NULL,
  `ID_UTILISATEUR` varchar(68) NOT NULL,
  `ID_GROUPE` int(11) DEFAULT NULL,
  `EN_ALTERNANCE` smallint(6) DEFAULT 0,
  `ABANDON` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ETUDIANT`
--

INSERT INTO `ETUDIANT` (`ID`, `ID_UTILISATEUR`, `ID_GROUPE`, `EN_ALTERNANCE`, `ABANDON`) VALUES
(62, '124598389', 32, 0, 0),
(63, '124598394', 32, 0, 0),
(64, '124598395', 33, 0, 0),
(65, '124598396', 33, 0, 0),
(66, '124598397', 34, 0, 0),
(67, '124598398', 34, 0, 0),
(68, '124598399', 35, 0, 0),
(69, '124598400', 35, 0, 1),
(70, '124598401', 36, 1, 0),
(71, '124598402', 36, 0, 0),
(72, '124598403', 37, 1, 0),
(73, '124598404', 37, 0, 1),
(74, '124598405', 38, 1, 0),
(75, '124598406', 38, 1, 0),
(76, '124598407', 39, 0, 0),
(77, '124598408', 39, 1, 0),
(78, '124598409', 40, 1, 0),
(79, '12537184', 40, 1, 0),
(80, '124598422', 41, 0, 0),
(81, '124598423', 41, 1, 1),
(82, '124598424', 38, 0, 0),
(83, '124598425', 38, 0, 0),
(84, '124598426', 39, 0, 0),
(85, '124598427', 39, 0, 0),
(86, '124598428', 40, 0, 0),
(87, '124598429', 40, 0, 0),
(88, '124598430', 41, 0, 0),
(89, '124598431', 41, 1, 0),
(90, '124598398', 1, 0, 0),
(100, '124598500', 30, 0, 0),
(101, '12650001', 38, 0, 0),
(102, '12650002', 38, 1, 0),
(103, '12650003', 38, 0, 0),
(104, '12650004', 38, 0, 0),
(105, '12650005', 38, 1, 0),
(106, '12650006', 38, 0, 0),
(107, '12650007', 38, 0, 0),
(108, '12650008', 38, 1, 0),
(109, '12650009', 38, 0, 0),
(110, '12650010', 38, 0, 0),
(111, '12650011', 39, 1, 0),
(112, '12650012', 39, 0, 0),
(113, '12650013', 39, 0, 0),
(114, '12650014', 39, 1, 0),
(115, '12650015', 39, 0, 0),
(116, '12650016', 39, 0, 0),
(117, '12650017', 39, 1, 0),
(118, '12650018', 39, 0, 0),
(119, '12650019', 39, 0, 0),
(120, '12650020', 39, 0, 0),
(121, '12650021', 42, 0, 0),
(122, '12650022', 42, 1, 0),
(123, '12650023', 42, 0, 0),
(124, '12650024', 42, 0, 0),
(125, '12650025', 42, 1, 0),
(126, '12650026', 42, 0, 0),
(127, '12650027', 42, 0, 0),
(128, '12650028', 42, 1, 0),
(129, '12650029', 42, 0, 0),
(130, '12650030', 42, 0, 0),
(131, '12650031', 43, 0, 0),
(132, '12650032', 43, 1, 0),
(133, '12650033', 43, 0, 0),
(134, '12650034', 43, 0, 0),
(135, '12650035', 43, 1, 0),
(136, '12650036', 43, 0, 0),
(137, '12650037', 43, 0, 0),
(138, '12650038', 43, 1, 0),
(139, '12650039', 43, 0, 0),
(140, '12650040', 43, 0, 0),
(141, '12650041', 40, 1, 0),
(142, '12650042', 40, 1, 0),
(143, '12650043', 40, 0, 0),
(144, '12650044', 40, 1, 0),
(145, '12650045', 40, 0, 0),
(146, '12650046', 40, 1, 0),
(147, '12650047', 40, 0, 0),
(148, '12650048', 40, 1, 0),
(149, '12650049', 40, 0, 0),
(150, '12650050', 40, 1, 0),
(151, '12650051', 41, 0, 0),
(152, '12650052', 41, 1, 0),
(153, '12650053', 41, 0, 0),
(154, '12650054', 41, 1, 0),
(155, '12650055', 41, 0, 0),
(156, '12650056', 41, 1, 0),
(157, '12650057', 41, 0, 0),
(158, '12650058', 41, 1, 0),
(159, '12650059', 41, 0, 0),
(160, '12650060', 41, 1, 0),
(161, '12650061', 44, 0, 0),
(162, '12650062', 44, 1, 0),
(163, '12650063', 44, 0, 0),
(164, '12650064', 44, 1, 0),
(165, '12650065', 44, 0, 0),
(166, '12650066', 44, 1, 0),
(167, '12650067', 44, 0, 0),
(168, '12650068', 44, 1, 0),
(169, '12650069', 44, 0, 0),
(170, '12650070', 44, 1, 0),
(171, '12650071', 45, 0, 0),
(172, '12650072', 45, 1, 0),
(173, '12650073', 45, 0, 0),
(174, '12650074', 45, 1, 0),
(175, '12650075', 45, 0, 0),
(176, '12650076', 45, 1, 0),
(177, '12650077', 45, 0, 0),
(178, '12650078', 45, 1, 0),
(179, '12650079', 45, 0, 0),
(180, '12650080', 45, 1, 0),
(181, '12800001', 32, 0, 0),
(182, '12900001', 32, 0, 0),
(183, '12621725', 41, 1, 0),
(184, '12642732', 41, 1, 0),
(185, '12674134', 41, 0, 0),
(186, '1001', 1, 1, 0);

-- --------------------------------------------------------

--
-- Structure de la table `FORMATION`
--

CREATE TABLE `FORMATION` (
  `ID` int(11) NOT NULL,
  `NOM` varchar(35) DEFAULT NULL,
  `CODE` int(11) DEFAULT NULL,
  `ACTIVE` smallint(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `FORMATION`
--

INSERT INTO `FORMATION` (`ID`, `NOM`, `CODE`, `ACTIVE`) VALUES
(1, 'Licence Informatique', 1001, 1),
(2, 'Master Informatique', 2001, 1),
(3, 'DUT Réseaux', 3001, 1),
(4, 'BUT Informatique', 1101, 1),
(5, 'BUT Réseaux', 1201, 1),
(6, 'Licence Web', 1301, 1),
(7, 'Licence Professionnelle', 1302, 1),
(8, 'Master Cybersécurité', 2101, 1),
(9, 'Master Intelligence Artificielle', 2102, 1),
(10, 'Master Data Science', 2103, 1),
(11, 'DU Programmation Avancée', 3002, 1),
(12, 'DU Sécurité des Systèmes', 3003, 1),
(13, 'Formation Continue Informatique', 4001, 1),
(14, 'Prépa Informatique', 5001, 1);

-- --------------------------------------------------------

--
-- Structure de la table `GROUPE`
--

CREATE TABLE `GROUPE` (
  `ID` int(11) NOT NULL,
  `ID_ANNEE_FORMATION` int(11) DEFAULT NULL,
  `NUMERO_ANNEE` int(11) DEFAULT NULL,
  `NOM` varchar(35) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `GROUPE`
--

INSERT INTO `GROUPE` (`ID`, `ID_ANNEE_FORMATION`, `NUMERO_ANNEE`, `NOM`) VALUES
(1, 1, 1, 'L1-Groupe A'),
(2, 1, 1, 'L1-Groupe B'),
(26, 1, 1, 'L1 Info B'),
(27, 2, 2, 'L2 Info A'),
(28, 2, 2, 'L2 Info B'),
(29, 3, 3, 'L3 Info'),
(30, 4, 1, 'M1 Info'),
(31, 5, 2, 'M2 Info'),
(32, 1, 1, 'L1A'),
(33, 1, 1, 'L1B'),
(34, 2, 2, 'L2A'),
(35, 2, 2, 'L2B'),
(36, 3, 3, 'L3A'),
(37, 3, 3, 'L3B'),
(38, 4, 1, 'M1A'),
(39, 4, 1, 'M1B'),
(40, 5, 2, 'M2A'),
(41, 5, 2, 'M2B'),
(42, 4, 1, 'M1C'),
(43, 4, 1, 'M1D'),
(44, 5, 2, 'M2C'),
(45, 5, 2, 'M2D');

-- --------------------------------------------------------

--
-- Structure de la table `JUSTIFICATIF`
--

CREATE TABLE `JUSTIFICATIF` (
  `ID` int(11) NOT NULL,
  `ID_ABSENCE` int(11) DEFAULT NULL,
  `ID_SECRETAIRE` int(11) DEFAULT NULL,
  `FICHIER_URL` varchar(255) DEFAULT NULL,
  `DATE_DEPOT` timestamp NULL DEFAULT current_timestamp(),
  `STATUT_VALIDATION` bit(2) NOT NULL DEFAULT b'0',
  `VALIDEE_PAR` varchar(50) DEFAULT NULL,
  `DATE_VALIDATION` timestamp NULL DEFAULT NULL,
  `COMMENTAIRE` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `JUSTIFICATIF`
--

INSERT INTO `JUSTIFICATIF` (`ID`, `ID_ABSENCE`, `ID_SECRETAIRE`, `FICHIER_URL`, `DATE_DEPOT`, `STATUT_VALIDATION`, `VALIDEE_PAR`, `DATE_VALIDATION`, `COMMENTAIRE`) VALUES
(3, 167, NULL, '/uploads/declaration-1770121146331-cours-ansible.pdf', '2026-02-02 23:00:00', b'00', NULL, NULL, NULL),
(4, 166, NULL, '/uploads/justification-166-1770816592666-TD_2_fait-_2025-2026.pdf', '2026-02-10 23:00:00', b'10', 'secretary', '2026-02-11 13:30:42', NULL),
(5, 161, NULL, '/uploads/justification-161-1770816702569-TD_2_fait-_2025-2026.pdf', '2026-02-10 23:00:00', b'01', 'secretary', '2026-02-11 13:31:47', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `NOTIFICATION`
--

CREATE TABLE `NOTIFICATION` (
  `ID` int(11) NOT NULL,
  `ID_ETUDIANT` int(11) NOT NULL,
  `CREER_PAR` varchar(45) DEFAULT NULL,
  `DATE_NOTIFICATION` date DEFAULT NULL,
  `MOTIF` varchar(255) DEFAULT NULL,
  `REALISEE` smallint(6) DEFAULT 0,
  `COMPTE_RENDU` varchar(255) DEFAULT NULL,
  `TYPE` varchar(75) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `NOTIFICATION`
--

INSERT INTO `NOTIFICATION` (`ID`, `ID_ETUDIANT`, `CREER_PAR`, `DATE_NOTIFICATION`, `MOTIF`, `REALISEE`, `COMPTE_RENDU`, `TYPE`) VALUES
(6, 75, 'Jean Dujardin', '2026-01-13', 'Décrochage', 0, '', 'CONVOCATION'),
(7, 78, 'Jean Dujardin', '2026-01-14', 'Alerte(absences repetes)', 1, '', 'CONVOCATION'),
(8, 83, 'Jean Dujardin', '2026-01-15', 'Absences Repétés', 0, '', 'CONVOCATION'),
(9, 79, 'Jean Dujardin', '2026-01-27', 'Pomme', 0, '', 'CONVOCATION'),
(10, 83, 'Jean Dujardin', '2026-02-04', 'Nul', 1, '', 'CONVOCATION'),
(11, 100, 'Manager', '2026-02-07', 'Convocation automatique suite à une alerte', 0, '', 'CONVOCATION'),
(12, 122, 'Jean Dujardin', '2026-02-07', 'Décrochage', 0, '', 'CONVOCATION'),
(13, 112, 'Jean Dujardin', '2026-03-03', 'Trop Absences injustifiés', 0, '', 'CONVOCATION'),
(14, 79, 'Jean Dujardin', '2026-03-05', 'GOAT DE LA SAE (apres moi bien sur)', 0, '', 'CONVOCATION'),
(15, 79, 'Jean Dujardin', '2026-03-05', 'GOAT DE LA SAE (apres moi bien sur)', 0, '', 'CONVOCATION'),
(16, 183, 'Jean Dujardin', '2026-03-05', 'Manque de discipline pendant les cours', 0, '', 'CONVOCATION'),
(17, 184, 'Jean Dujardin', '2026-03-05', 'Manque de discipline pendant les cours', 0, '', 'CONVOCATION'),
(18, 185, 'Jean Dujardin', '2026-03-05', 'Manque de discipline pendant les cours', 0, '', 'CONVOCATION'),
(19, 62, 'enseignant', '2026-03-20', 'Rattrapage DS prévu le 2026-03-20 à 17:00', 0, NULL, 'RATTRAPAGE_DS'),
(20, 78, 'enseignant', '2026-03-20', 'Rattrapage DS prévu le 2026-03-20 à 17:00', 0, NULL, 'RATTRAPAGE_DS'),
(21, 71, 'enseignant', '2026-03-20', 'Rattrapage DS prévu le 2026-03-20 à 17:00', 0, NULL, 'RATTRAPAGE_DS'),
(22, 79, 'enseignant', '2026-03-20', 'Rattrapage DS prévu le 2026-03-20 à 17:00', 0, NULL, 'RATTRAPAGE_DS');

-- --------------------------------------------------------

--
-- Structure de la table `PARAMETRES`
--

CREATE TABLE `PARAMETRES` (
  `SEUILALERTE` int(11) NOT NULL,
  `DELAISJUSTIFICATION` int(11) NOT NULL,
  `SEUILDERETARD` varchar(50) NOT NULL,
  `ID` int(11) NOT NULL,
  `TYPEMOTIF` varchar(190) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `PARAMETRES`
--

INSERT INTO `PARAMETRES` (`SEUILALERTE`, `DELAISJUSTIFICATION`, `SEUILDERETARD`, `ID`, `TYPEMOTIF`) VALUES
(4, 5, '15%', 1, 'Maladie, Transport, Grippe');

-- --------------------------------------------------------

--
-- Structure de la table `RESPONSABLE_ANNEE`
--

CREATE TABLE `RESPONSABLE_ANNEE` (
  `ID` int(11) NOT NULL,
  `ID_UTILISATEUR` varchar(68) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `RESPONSABLE_ANNEE`
--

INSERT INTO `RESPONSABLE_ANNEE` (`ID`, `ID_UTILISATEUR`) VALUES
(3, '105'),
(1, '124598393'),
(2, '124598393'),
(4, '12594348'),
(7, '12594352'),
(8, '12900003');

-- --------------------------------------------------------

--
-- Structure de la table `RETARD`
--

CREATE TABLE `RETARD` (
  `ID` int(11) NOT NULL,
  `ID_ETUDIANT` int(11) NOT NULL,
  `ID_SEANCE` int(11) NOT NULL,
  `MOTIF` varchar(50) NOT NULL,
  `SAISIE_PAR` varchar(50) NOT NULL,
  `DATE_SAISIE` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `RETARD`
--

INSERT INTO `RETARD` (`ID`, `ID_ETUDIANT`, `ID_SEANCE`, `MOTIF`, `SAISIE_PAR`, `DATE_SAISIE`) VALUES
(1, 1, 10, 'Retard transport', 'enseignant', '2025-09-16 00:00:00'),
(2, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16 00:00:00'),
(3, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17 00:00:00'),
(4, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18 00:00:00'),
(5, 1, 1, 'Transport', 'ENSEIGNANT', '2025-09-16 00:00:00'),
(6, 2, 2, 'Retard exceptionnel', 'ENSEIGNANT', '2025-09-17 00:00:00'),
(7, 3, 4, 'Problème personnel', 'SECRETAIRE', '2025-09-18 00:00:00'),
(8, 5, 6, 'Transport', 'ENSEIGNANT', '2025-09-19 00:00:00'),
(9, 7, 8, 'Alternance', 'ENSEIGNANT', '2025-09-20 00:00:00'),
(10, 9, 10, 'Transport', 'SECRETAIRE', '2025-09-21 00:00:00'),
(11, 11, 12, 'Alternance', 'ENSEIGNANT', '2025-09-22 00:00:00'),
(12, 14, 14, 'Problème personnel', 'ENSEIGNANT', '2025-09-23 00:00:00'),
(13, 16, 15, 'Transport', 'SECRETAIRE', '2025-09-24 00:00:00'),
(14, 18, 18, 'Alternance', 'ENSEIGNANT', '2025-09-25 00:00:00'),
(15, 1, 10, 'Retard transport', 'enseignant', '2025-09-16 00:00:00'),
(16, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16 00:00:00'),
(17, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17 00:00:00'),
(18, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18 00:00:00'),
(19, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(20, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(21, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(22, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(23, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(24, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(25, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(26, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(27, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(28, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(29, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(30, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(31, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(32, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(33, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(34, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(35, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(36, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(37, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(38, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(39, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(40, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(41, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(42, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(43, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(44, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(45, 1, 10, 'Retard transport', 'enseignant', '2025-09-16 00:00:00'),
(46, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16 00:00:00'),
(47, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17 00:00:00'),
(48, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18 00:00:00'),
(49, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(50, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(51, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(52, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(53, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(54, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(55, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(56, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(57, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(58, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(59, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(60, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(61, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(62, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(63, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(64, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(65, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(66, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(67, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(68, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(69, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(70, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(71, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(72, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(73, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(74, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(75, 1, 10, 'Retard transport', 'enseignant', '2025-09-16 00:00:00'),
(76, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16 00:00:00'),
(77, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17 00:00:00'),
(78, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18 00:00:00'),
(79, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(80, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(81, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(82, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(83, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(84, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(85, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(86, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12 00:00:00'),
(87, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12 00:00:00'),
(88, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12 00:00:00'),
(89, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(90, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(91, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(92, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(93, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(94, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(95, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(96, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(97, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(98, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(99, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(100, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(101, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13 00:00:00'),
(102, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(103, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13 00:00:00'),
(104, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13 00:00:00'),
(105, 101, 200, 'Transport', 'ENSEIGNANT', '2025-10-06 08:10:00'),
(106, 103, 201, 'Réveil tardif', 'ENSEIGNANT', '2025-10-13 08:05:00'),
(107, 105, 202, 'Problème personnel', 'SECRETAIRE', '2025-10-20 08:10:00'),
(108, 107, 203, 'Transport', 'ENSEIGNANT', '2025-10-27 08:08:00'),
(109, 109, 204, 'Retard bus', 'ENSEIGNANT', '2025-11-03 08:06:00'),
(110, 111, 218, 'Transport retardé', 'SECRETAIRE', '2025-10-06 10:12:00'),
(111, 113, 219, 'Salle introuvable', 'ENSEIGNANT', '2025-10-13 10:07:00'),
(112, 115, 220, 'Transport', 'ENSEIGNANT', '2025-10-20 10:09:00'),
(113, 117, 221, 'Réveil tardif', 'ENSEIGNANT', '2025-10-27 10:08:00'),
(114, 119, 222, 'Badge oublié', 'SECRETAIRE', '2025-11-03 10:06:00'),
(115, 121, 234, 'Problème personnel', 'ENSEIGNANT', '2025-10-08 08:09:00'),
(116, 123, 235, 'Transport', 'ENSEIGNANT', '2025-10-15 08:11:00'),
(117, 125, 236, 'Retard bus', 'ENSEIGNANT', '2025-10-22 08:05:00'),
(118, 127, 237, 'Réveil tardif', 'SECRETAIRE', '2025-10-29 08:07:00'),
(119, 129, 238, 'Problème personnel', 'ENSEIGNANT', '2025-11-05 08:10:00'),
(120, 131, 250, 'Transport', 'ENSEIGNANT', '2025-10-08 10:06:00'),
(121, 133, 251, 'Retard exceptionnel', 'ENSEIGNANT', '2025-10-15 10:07:00'),
(122, 135, 252, 'Transport', 'ENSEIGNANT', '2025-10-22 10:04:00'),
(123, 137, 253, 'Problème personnel', 'SECRETAIRE', '2025-10-29 10:08:00'),
(124, 139, 254, 'Transport', 'ENSEIGNANT', '2025-11-05 10:10:00'),
(125, 141, 264, 'Retard bus', 'ENSEIGNANT', '2025-10-09 08:06:00'),
(126, 143, 265, 'Réveil tardif', 'ENSEIGNANT', '2025-10-16 08:09:00'),
(127, 145, 266, 'Salle introuvable', 'ENSEIGNANT', '2025-10-23 08:05:00'),
(128, 147, 267, 'Transport', 'ENSEIGNANT', '2025-10-30 08:08:00'),
(129, 149, 268, 'Problème personnel', 'ENSEIGNANT', '2025-11-06 08:07:00'),
(130, 151, 280, 'Transport', 'ENSEIGNANT', '2025-10-09 10:07:00'),
(131, 153, 281, 'Badge oublié', 'SECRETAIRE', '2025-10-16 10:06:00'),
(132, 155, 282, 'Problème personnel', 'ENSEIGNANT', '2025-10-23 10:09:00'),
(133, 157, 283, 'Transport', 'ENSEIGNANT', '2025-10-30 10:10:00'),
(134, 159, 284, 'Réveil tardif', 'ENSEIGNANT', '2025-11-06 10:08:00'),
(135, 161, 294, 'Transport', 'ENSEIGNANT', '2025-10-10 08:08:00'),
(136, 163, 295, 'Retard exceptionnel', 'SECRETAIRE', '2025-10-17 08:07:00'),
(137, 165, 296, 'Problème personnel', 'ENSEIGNANT', '2025-10-24 08:11:00'),
(138, 167, 297, 'Transport', 'ENSEIGNANT', '2025-10-31 08:09:00'),
(139, 169, 298, 'Retard bus', 'ENSEIGNANT', '2025-11-07 08:05:00'),
(140, 171, 310, 'Transport', 'ENSEIGNANT', '2025-10-10 10:11:00'),
(141, 173, 311, 'Salle introuvable', 'ENSEIGNANT', '2025-10-17 10:09:00'),
(142, 175, 312, 'Réveil tardif', 'ENSEIGNANT', '2025-10-24 10:06:00'),
(143, 177, 313, 'Transport', 'ENSEIGNANT', '2025-10-31 10:08:00'),
(144, 179, 314, 'Problème personnel', 'SECRETAIRE', '2025-11-07 10:10:00'),
(145, 102, 324, 'Transport', 'ENSEIGNANT', '2026-03-02 08:07:00'),
(146, 104, 325, 'Réveil tardif', 'ENSEIGNANT', '2026-03-09 08:04:00'),
(147, 106, 326, 'Problème personnel', 'SECRETAIRE', '2026-03-16 08:08:00'),
(148, 108, 327, 'Transport', 'ENSEIGNANT', '2026-03-23 08:10:00'),
(149, 110, 328, 'Retard bus', 'ENSEIGNANT', '2026-03-30 08:06:00'),
(150, 112, 336, 'Transport retardé', 'SECRETAIRE', '2026-03-02 10:09:00'),
(151, 114, 337, 'Salle introuvable', 'ENSEIGNANT', '2026-03-09 10:05:00'),
(152, 116, 338, 'Transport', 'ENSEIGNANT', '2026-03-16 10:08:00'),
(153, 118, 339, 'Réveil tardif', 'ENSEIGNANT', '2026-03-23 10:07:00'),
(154, 120, 340, 'Badge oublié', 'SECRETAIRE', '2026-03-30 10:06:00'),
(155, 122, 348, 'Problème personnel', 'ENSEIGNANT', '2026-03-04 08:09:00'),
(156, 124, 349, 'Transport', 'ENSEIGNANT', '2026-03-11 08:10:00'),
(157, 126, 350, 'Retard bus', 'ENSEIGNANT', '2026-03-18 08:08:00'),
(158, 128, 351, 'Réveil tardif', 'SECRETAIRE', '2026-03-25 08:07:00'),
(159, 130, 352, 'Problème personnel', 'ENSEIGNANT', '2026-04-01 08:11:00'),
(160, 132, 360, 'Transport', 'ENSEIGNANT', '2026-03-04 10:06:00'),
(161, 134, 361, 'Retard exceptionnel', 'ENSEIGNANT', '2026-03-11 10:09:00'),
(162, 136, 362, 'Transport', 'ENSEIGNANT', '2026-03-18 10:05:00'),
(163, 138, 363, 'Problème personnel', 'SECRETAIRE', '2026-03-25 10:08:00'),
(164, 140, 364, 'Transport', 'ENSEIGNANT', '2026-04-01 10:10:00'),
(165, 142, 372, 'Retard bus', 'ENSEIGNANT', '2026-03-05 08:07:00'),
(166, 144, 373, 'Réveil tardif', 'ENSEIGNANT', '2026-03-12 08:06:00'),
(167, 146, 374, 'Salle introuvable', 'ENSEIGNANT', '2026-03-19 08:09:00'),
(168, 148, 375, 'Transport', 'ENSEIGNANT', '2026-03-26 08:08:00'),
(169, 150, 376, 'Problème personnel', 'ENSEIGNANT', '2026-04-02 08:07:00'),
(170, 152, 384, 'Transport', 'ENSEIGNANT', '2026-03-05 10:07:00'),
(171, 154, 385, 'Badge oublié', 'SECRETAIRE', '2026-03-12 10:06:00'),
(172, 156, 386, 'Problème personnel', 'ENSEIGNANT', '2026-03-19 10:09:00'),
(173, 158, 387, 'Transport', 'ENSEIGNANT', '2026-03-26 10:10:00'),
(174, 160, 388, 'Réveil tardif', 'ENSEIGNANT', '2026-04-02 10:08:00'),
(175, 162, 396, 'Transport', 'ENSEIGNANT', '2026-03-06 08:08:00'),
(176, 164, 397, 'Retard exceptionnel', 'SECRETAIRE', '2026-03-13 08:07:00'),
(177, 166, 398, 'Problème personnel', 'ENSEIGNANT', '2026-03-20 08:11:00'),
(178, 168, 399, 'Transport', 'ENSEIGNANT', '2026-03-27 08:09:00'),
(179, 170, 400, 'Retard bus', 'ENSEIGNANT', '2026-04-03 08:05:00'),
(180, 172, 408, 'Transport', 'ENSEIGNANT', '2026-03-06 10:11:00'),
(181, 174, 409, 'Salle introuvable', 'ENSEIGNANT', '2026-03-13 10:09:00'),
(182, 176, 410, 'Réveil tardif', 'ENSEIGNANT', '2026-03-20 10:06:00'),
(183, 178, 411, 'Transport', 'ENSEIGNANT', '2026-03-27 10:08:00'),
(184, 180, 412, 'Problème personnel', 'SECRETAIRE', '2026-04-03 10:10:00'),
(185, 62, 10, 'Retard bus', 'Admin Import', '2026-02-08 09:15:00'),
(186, 63, 11, 'Réveil tardif', 'Admin Import', '2026-02-08 08:30:00'),
(187, 64, 12, 'Embouteillages', 'Admin Import', '2026-02-09 09:00:00'),
(188, 148, 269, 'test', 'secretary', '2026-02-10 16:52:45'),
(189, 148, 269, 'test2', 'secretary', '2026-02-10 16:53:36'),
(190, 148, 269, 'On dirait Timothee', 'secretary', '2026-02-10 16:54:08'),
(191, 148, 276, '', 'secretary', '2026-02-12 16:41:26');

-- --------------------------------------------------------

--
-- Structure de la table `SEANCE`
--

CREATE TABLE `SEANCE` (
  `ID` int(11) NOT NULL,
  `ID_COURS` int(11) DEFAULT NULL,
  `ID_GROUPE` int(11) DEFAULT NULL,
  `ID_ENSEIGNANT` int(11) DEFAULT NULL,
  `DATE_SEANCE` date DEFAULT NULL,
  `HEURE_DEBUT` time DEFAULT NULL,
  `HEURE_FIN` time DEFAULT NULL,
  `EST_EVALUATION` smallint(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `SEANCE`
--

INSERT INTO `SEANCE` (`ID`, `ID_COURS`, `ID_GROUPE`, `ID_ENSEIGNANT`, `DATE_SEANCE`, `HEURE_DEBUT`, `HEURE_FIN`, `EST_EVALUATION`) VALUES
(23, 25, 1, 17, '2026-02-01', '08:00:00', '10:00:00', 0),
(24, 25, 2, 17, '2026-02-01', '10:00:00', '12:00:00', 0),
(25, 26, 1, 17, '2026-02-01', '13:00:00', '15:00:00', 0),
(26, 26, 2, 17, '2026-02-01', '15:00:00', '17:00:00', 0),
(27, 27, 1, 17, '2026-02-02', '08:00:00', '10:00:00', 1),
(28, 27, 2, 17, '2026-02-02', '10:00:00', '12:00:00', 1),
(29, 25, 1, 17, '2026-02-08', '08:00:00', '10:00:00', 0),
(30, 25, 2, 17, '2026-02-08', '10:00:00', '12:00:00', 0),
(31, 26, 1, 17, '2026-02-08', '13:00:00', '15:00:00', 0),
(32, 26, 2, 17, '2026-02-08', '15:00:00', '17:00:00', 0),
(33, 27, 1, 17, '2026-02-09', '08:00:00', '10:00:00', 0),
(34, 27, 2, 17, '2026-02-09', '10:00:00', '12:00:00', 0),
(47, 25, 1, 17, '2026-02-01', '08:00:00', '10:00:00', 0),
(48, 25, 2, 17, '2026-02-01', '10:00:00', '12:00:00', 0),
(49, 26, 1, 17, '2026-02-01', '13:00:00', '15:00:00', 0),
(50, 26, 2, 17, '2026-02-01', '15:00:00', '17:00:00', 0),
(51, 27, 1, 17, '2026-02-02', '08:00:00', '10:00:00', 1),
(52, 27, 2, 17, '2026-02-02', '10:00:00', '12:00:00', 1),
(53, 25, 1, 17, '2026-02-08', '08:00:00', '10:00:00', 0),
(54, 25, 2, 17, '2026-02-08', '10:00:00', '12:00:00', 0),
(55, 26, 1, 17, '2026-02-08', '13:00:00', '15:00:00', 0),
(56, 26, 2, 17, '2026-02-08', '15:00:00', '17:00:00', 0),
(57, 27, 1, 17, '2026-02-09', '08:00:00', '10:00:00', 0),
(58, 27, 2, 17, '2026-02-09', '10:00:00', '12:00:00', 0),
(71, 25, 32, 17, '2026-02-01', '08:00:00', '10:00:00', 0),
(72, 25, 33, 17, '2026-02-01', '10:00:00', '12:00:00', 0),
(73, 26, 32, 17, '2026-02-01', '13:00:00', '15:00:00', 0),
(74, 26, 33, 17, '2026-02-01', '15:00:00', '17:00:00', 0),
(75, 27, 32, 17, '2026-02-02', '08:00:00', '10:00:00', 1),
(76, 27, 33, 17, '2026-02-02', '10:00:00', '12:00:00', 1),
(77, 25, 32, 17, '2026-02-08', '08:00:00', '10:00:00', 0),
(78, 25, 33, 17, '2026-02-08', '10:00:00', '12:00:00', 0),
(79, 26, 32, 17, '2026-02-08', '13:00:00', '15:00:00', 0),
(80, 26, 33, 17, '2026-02-08', '15:00:00', '17:00:00', 0),
(81, 27, 32, 17, '2026-02-09', '08:00:00', '10:00:00', 0),
(82, 27, 33, 17, '2026-02-09', '10:00:00', '12:00:00', 0),
(83, 29, 34, 18, '2026-02-01', '08:00:00', '10:00:00', 0),
(84, 29, 35, 18, '2026-02-01', '10:00:00', '12:00:00', 0),
(85, 30, 34, 18, '2026-02-01', '13:00:00', '15:00:00', 0),
(86, 30, 35, 18, '2026-02-01', '15:00:00', '17:00:00', 0),
(87, 31, 34, 18, '2026-02-02', '08:00:00', '10:00:00', 1),
(88, 31, 35, 18, '2026-02-02', '10:00:00', '12:00:00', 1),
(89, 29, 34, 18, '2026-02-08', '08:00:00', '10:00:00', 0),
(90, 29, 35, 18, '2026-02-08', '10:00:00', '12:00:00', 0),
(91, 30, 34, 18, '2026-02-08', '13:00:00', '15:00:00', 0),
(92, 30, 35, 18, '2026-02-08', '15:00:00', '17:00:00', 0),
(93, 31, 34, 18, '2026-02-09', '08:00:00', '10:00:00', 0),
(94, 31, 35, 18, '2026-02-09', '10:00:00', '12:00:00', 0),
(95, 29, 36, 18, '2026-02-01', '08:00:00', '10:00:00', 0),
(96, 29, 37, 18, '2026-02-01', '10:00:00', '12:00:00', 0),
(97, 30, 36, 18, '2026-02-01', '13:00:00', '15:00:00', 0),
(98, 30, 37, 18, '2026-02-01', '15:00:00', '17:00:00', 0),
(99, 31, 36, 18, '2026-02-02', '08:00:00', '10:00:00', 1),
(100, 31, 37, 18, '2026-02-02', '10:00:00', '12:00:00', 1),
(101, 29, 36, 18, '2026-02-08', '08:00:00', '10:00:00', 0),
(102, 29, 37, 18, '2026-02-08', '10:00:00', '12:00:00', 0),
(103, 30, 36, 18, '2026-02-08', '13:00:00', '15:00:00', 0),
(104, 30, 37, 18, '2026-02-08', '15:00:00', '17:00:00', 0),
(105, 31, 36, 18, '2026-02-09', '08:00:00', '10:00:00', 0),
(106, 31, 37, 18, '2026-02-09', '10:00:00', '12:00:00', 0),
(107, 30, 38, 18, '2026-02-01', '08:00:00', '10:00:00', 0),
(108, 30, 39, 18, '2026-02-01', '10:00:00', '12:00:00', 0),
(109, 31, 38, 18, '2026-02-01', '13:00:00', '15:00:00', 0),
(110, 31, 39, 18, '2026-02-01', '15:00:00', '17:00:00', 0),
(111, 31, 40, 18, '2026-02-02', '08:00:00', '10:00:00', 1),
(112, 31, 41, 18, '2026-02-02', '10:00:00', '12:00:00', 1),
(113, 34, 40, 18, '2026-02-02', '10:00:00', '12:00:00', 0),
(114, 33, 40, 18, '2026-02-02', '14:00:00', '16:00:00', 0),
(115, 33, 40, 18, '2026-02-02', '16:00:00', '18:00:00', 0),
(116, 31, 40, 18, '2026-02-03', '08:00:00', '12:00:00', 0),
(117, 34, 40, 18, '2026-02-03', '14:00:00', '16:00:00', 0),
(118, 26, 30, 21, '2026-04-15', '13:09:24', '16:09:24', 1),
(200, 30, 38, 18, '2025-10-06', '08:00:00', '10:00:00', 0),
(201, 30, 38, 18, '2025-10-13', '08:00:00', '10:00:00', 0),
(202, 30, 38, 18, '2025-10-20', '08:00:00', '10:00:00', 0),
(203, 30, 38, 18, '2025-10-27', '08:00:00', '10:00:00', 0),
(204, 30, 38, 18, '2025-11-03', '08:00:00', '10:00:00', 0),
(205, 30, 38, 18, '2025-11-10', '08:00:00', '10:00:00', 0),
(206, 30, 38, 18, '2025-11-17', '08:00:00', '10:00:00', 0),
(207, 30, 38, 18, '2025-11-24', '08:00:00', '10:00:00', 0),
(208, 30, 38, 18, '2025-12-01', '08:00:00', '10:00:00', 0),
(209, 30, 38, 18, '2025-12-08', '08:00:00', '10:00:00', 1),
(210, 31, 38, 18, '2025-10-07', '10:00:00', '12:00:00', 0),
(211, 31, 38, 18, '2025-10-14', '10:00:00', '12:00:00', 0),
(212, 31, 38, 18, '2025-10-21', '10:00:00', '12:00:00', 0),
(213, 31, 38, 18, '2025-10-28', '10:00:00', '12:00:00', 0),
(214, 31, 38, 18, '2025-11-04', '10:00:00', '12:00:00', 0),
(215, 31, 38, 18, '2025-11-18', '10:00:00', '12:00:00', 0),
(216, 31, 38, 18, '2025-11-25', '10:00:00', '12:00:00', 0),
(217, 31, 38, 18, '2025-12-02', '10:00:00', '12:00:00', 1),
(218, 33, 39, 19, '2025-10-06', '10:00:00', '12:00:00', 0),
(219, 33, 39, 19, '2025-10-13', '10:00:00', '12:00:00', 0),
(220, 33, 39, 19, '2025-10-20', '10:00:00', '12:00:00', 0),
(221, 33, 39, 19, '2025-10-27', '10:00:00', '12:00:00', 0),
(222, 33, 39, 19, '2025-11-03', '10:00:00', '12:00:00', 0),
(223, 33, 39, 19, '2025-11-10', '10:00:00', '12:00:00', 0),
(224, 33, 39, 19, '2025-11-17', '10:00:00', '12:00:00', 0),
(225, 33, 39, 19, '2025-11-24', '10:00:00', '12:00:00', 1),
(226, 34, 39, 19, '2025-10-07', '14:00:00', '16:00:00', 0),
(227, 34, 39, 19, '2025-10-14', '14:00:00', '16:00:00', 0),
(228, 34, 39, 19, '2025-10-21', '14:00:00', '16:00:00', 0),
(229, 34, 39, 19, '2025-10-28', '14:00:00', '16:00:00', 0),
(230, 34, 39, 19, '2025-11-04', '14:00:00', '16:00:00', 0),
(231, 34, 39, 19, '2025-11-18', '14:00:00', '16:00:00', 0),
(232, 34, 39, 19, '2025-11-25', '14:00:00', '16:00:00', 0),
(233, 34, 39, 19, '2025-12-02', '14:00:00', '16:00:00', 1),
(234, 30, 42, 18, '2025-10-08', '08:00:00', '10:00:00', 0),
(235, 30, 42, 18, '2025-10-15', '08:00:00', '10:00:00', 0),
(236, 30, 42, 18, '2025-10-22', '08:00:00', '10:00:00', 0),
(237, 30, 42, 18, '2025-10-29', '08:00:00', '10:00:00', 0),
(238, 30, 42, 18, '2025-11-05', '08:00:00', '10:00:00', 0),
(239, 30, 42, 18, '2025-11-12', '08:00:00', '10:00:00', 0),
(240, 30, 42, 18, '2025-11-19', '08:00:00', '10:00:00', 0),
(241, 30, 42, 18, '2025-11-26', '08:00:00', '10:00:00', 1),
(242, 31, 42, 18, '2025-10-09', '10:00:00', '12:00:00', 0),
(243, 31, 42, 18, '2025-10-16', '10:00:00', '12:00:00', 0),
(244, 31, 42, 18, '2025-10-23', '10:00:00', '12:00:00', 0),
(245, 31, 42, 18, '2025-10-30', '10:00:00', '12:00:00', 0),
(246, 31, 42, 18, '2025-11-06', '10:00:00', '12:00:00', 0),
(247, 31, 42, 18, '2025-11-13', '10:00:00', '12:00:00', 0),
(248, 31, 42, 18, '2025-11-20', '10:00:00', '12:00:00', 0),
(249, 31, 42, 18, '2025-11-27', '10:00:00', '12:00:00', 1),
(250, 33, 43, 19, '2025-10-08', '10:00:00', '12:00:00', 0),
(251, 33, 43, 19, '2025-10-15', '10:00:00', '12:00:00', 0),
(252, 33, 43, 19, '2025-10-22', '10:00:00', '12:00:00', 0),
(253, 33, 43, 19, '2025-10-29', '10:00:00', '12:00:00', 0),
(254, 33, 43, 19, '2025-11-05', '10:00:00', '12:00:00', 0),
(255, 33, 43, 19, '2025-11-12', '10:00:00', '12:00:00', 0),
(256, 33, 43, 19, '2025-11-19', '10:00:00', '12:00:00', 1),
(257, 34, 43, 19, '2025-10-09', '14:00:00', '16:00:00', 0),
(258, 34, 43, 19, '2025-10-16', '14:00:00', '16:00:00', 0),
(259, 34, 43, 19, '2025-10-23', '14:00:00', '16:00:00', 0),
(260, 34, 43, 19, '2025-10-30', '14:00:00', '16:00:00', 0),
(261, 34, 43, 19, '2025-11-06', '14:00:00', '16:00:00', 0),
(262, 34, 43, 19, '2025-11-13', '14:00:00', '16:00:00', 0),
(263, 34, 43, 19, '2025-11-20', '14:00:00', '16:00:00', 1),
(264, 30, 40, 18, '2025-10-09', '08:00:00', '10:00:00', 0),
(265, 30, 40, 18, '2025-10-16', '08:00:00', '10:00:00', 0),
(266, 30, 40, 18, '2025-10-23', '08:00:00', '10:00:00', 0),
(267, 30, 40, 18, '2025-10-30', '08:00:00', '10:00:00', 0),
(268, 30, 40, 18, '2025-11-06', '08:00:00', '10:00:00', 0),
(269, 30, 40, 18, '2025-11-13', '08:00:00', '10:00:00', 0),
(270, 30, 40, 18, '2025-11-20', '08:00:00', '10:00:00', 0),
(271, 30, 40, 18, '2025-11-27', '08:00:00', '10:00:00', 1),
(272, 31, 40, 18, '2025-10-10', '10:00:00', '12:00:00', 0),
(273, 31, 40, 18, '2025-10-17', '10:00:00', '12:00:00', 0),
(274, 31, 40, 18, '2025-10-24', '10:00:00', '12:00:00', 0),
(275, 31, 40, 18, '2025-10-31', '10:00:00', '12:00:00', 0),
(276, 31, 40, 18, '2025-11-07', '10:00:00', '12:00:00', 0),
(277, 31, 40, 18, '2025-11-14', '10:00:00', '12:00:00', 0),
(278, 31, 40, 18, '2025-11-21', '10:00:00', '12:00:00', 0),
(279, 31, 40, 18, '2025-11-28', '10:00:00', '12:00:00', 1),
(280, 33, 41, 19, '2025-10-09', '10:00:00', '12:00:00', 0),
(281, 33, 41, 19, '2025-10-16', '10:00:00', '12:00:00', 0),
(282, 33, 41, 19, '2025-10-23', '10:00:00', '12:00:00', 0),
(283, 33, 41, 19, '2025-10-30', '10:00:00', '12:00:00', 0),
(284, 33, 41, 19, '2025-11-06', '10:00:00', '12:00:00', 0),
(285, 33, 41, 19, '2025-11-13', '10:00:00', '12:00:00', 0),
(286, 33, 41, 19, '2025-11-20', '10:00:00', '12:00:00', 1),
(287, 34, 41, 19, '2025-10-10', '14:00:00', '16:00:00', 0),
(288, 34, 41, 19, '2025-10-17', '14:00:00', '16:00:00', 0),
(289, 34, 41, 19, '2025-10-24', '14:00:00', '16:00:00', 0),
(290, 34, 41, 19, '2025-10-31', '14:00:00', '16:00:00', 0),
(291, 34, 41, 19, '2025-11-07', '14:00:00', '16:00:00', 0),
(292, 34, 41, 19, '2025-11-14', '14:00:00', '16:00:00', 0),
(293, 34, 41, 19, '2025-11-21', '14:00:00', '16:00:00', 1),
(294, 30, 44, 18, '2025-10-10', '08:00:00', '10:00:00', 0),
(295, 30, 44, 18, '2025-10-17', '08:00:00', '10:00:00', 0),
(296, 30, 44, 18, '2025-10-24', '08:00:00', '10:00:00', 0),
(297, 30, 44, 18, '2025-10-31', '08:00:00', '10:00:00', 0),
(298, 30, 44, 18, '2025-11-07', '08:00:00', '10:00:00', 0),
(299, 30, 44, 18, '2025-11-14', '08:00:00', '10:00:00', 0),
(300, 30, 44, 18, '2025-11-21', '08:00:00', '10:00:00', 0),
(301, 30, 44, 18, '2025-11-28', '08:00:00', '10:00:00', 1),
(302, 31, 44, 18, '2025-10-11', '10:00:00', '12:00:00', 0),
(303, 31, 44, 18, '2025-10-18', '10:00:00', '12:00:00', 0),
(304, 31, 44, 18, '2025-10-25', '10:00:00', '12:00:00', 0),
(305, 31, 44, 18, '2025-11-01', '10:00:00', '12:00:00', 0),
(306, 31, 44, 18, '2025-11-08', '10:00:00', '12:00:00', 0),
(307, 31, 44, 18, '2025-11-15', '10:00:00', '12:00:00', 0),
(308, 31, 44, 18, '2025-11-22', '10:00:00', '12:00:00', 0),
(309, 31, 44, 18, '2025-11-29', '10:00:00', '12:00:00', 1),
(310, 33, 45, 19, '2025-10-10', '10:00:00', '12:00:00', 0),
(311, 33, 45, 19, '2025-10-17', '10:00:00', '12:00:00', 0),
(312, 33, 45, 19, '2025-10-24', '10:00:00', '12:00:00', 0),
(313, 33, 45, 19, '2025-10-31', '10:00:00', '12:00:00', 0),
(314, 33, 45, 19, '2025-11-07', '10:00:00', '12:00:00', 0),
(315, 33, 45, 19, '2025-11-14', '10:00:00', '12:00:00', 0),
(316, 33, 45, 19, '2025-11-21', '10:00:00', '12:00:00', 1),
(317, 34, 45, 19, '2025-10-11', '14:00:00', '16:00:00', 0),
(318, 34, 45, 19, '2025-10-18', '14:00:00', '16:00:00', 0),
(319, 34, 45, 19, '2025-10-25', '14:00:00', '16:00:00', 0),
(320, 34, 45, 19, '2025-11-01', '14:00:00', '16:00:00', 0),
(321, 34, 45, 19, '2025-11-08', '14:00:00', '16:00:00', 0),
(322, 34, 45, 19, '2025-11-15', '14:00:00', '16:00:00', 0),
(323, 34, 45, 19, '2025-11-22', '14:00:00', '16:00:00', 1),
(324, 30, 38, 18, '2026-03-02', '08:00:00', '10:00:00', 0),
(325, 30, 38, 18, '2026-03-09', '08:00:00', '10:00:00', 0),
(326, 30, 38, 18, '2026-03-16', '08:00:00', '10:00:00', 0),
(327, 30, 38, 18, '2026-03-23', '08:00:00', '10:00:00', 0),
(328, 30, 38, 18, '2026-03-30', '08:00:00', '10:00:00', 0),
(329, 30, 38, 18, '2026-04-06', '08:00:00', '10:00:00', 1),
(330, 31, 38, 18, '2026-03-03', '10:00:00', '12:00:00', 0),
(331, 31, 38, 18, '2026-03-10', '10:00:00', '12:00:00', 0),
(332, 31, 38, 18, '2026-03-17', '10:00:00', '12:00:00', 0),
(333, 31, 38, 18, '2026-03-24', '10:00:00', '12:00:00', 0),
(334, 31, 38, 18, '2026-03-31', '10:00:00', '12:00:00', 0),
(335, 31, 38, 18, '2026-04-07', '10:00:00', '12:00:00', 1),
(336, 33, 39, 19, '2026-03-02', '10:00:00', '12:00:00', 0),
(337, 33, 39, 19, '2026-03-09', '10:00:00', '12:00:00', 0),
(338, 33, 39, 19, '2026-03-16', '10:00:00', '12:00:00', 0),
(339, 33, 39, 19, '2026-03-23', '10:00:00', '12:00:00', 0),
(340, 33, 39, 19, '2026-03-30', '10:00:00', '12:00:00', 0),
(341, 33, 39, 19, '2026-04-06', '10:00:00', '12:00:00', 1),
(342, 34, 39, 19, '2026-03-03', '14:00:00', '16:00:00', 0),
(343, 34, 39, 19, '2026-03-10', '14:00:00', '16:00:00', 0),
(344, 34, 39, 19, '2026-03-17', '14:00:00', '16:00:00', 0),
(345, 34, 39, 19, '2026-03-24', '14:00:00', '16:00:00', 0),
(346, 34, 39, 19, '2026-03-31', '14:00:00', '16:00:00', 0),
(347, 34, 39, 19, '2026-04-07', '14:00:00', '16:00:00', 1),
(348, 30, 42, 18, '2026-03-04', '08:00:00', '10:00:00', 0),
(349, 30, 42, 18, '2026-03-11', '08:00:00', '10:00:00', 0),
(350, 30, 42, 18, '2026-03-18', '08:00:00', '10:00:00', 0),
(351, 30, 42, 18, '2026-03-25', '08:00:00', '10:00:00', 0),
(352, 30, 42, 18, '2026-04-01', '08:00:00', '10:00:00', 0),
(353, 30, 42, 18, '2026-04-08', '08:00:00', '10:00:00', 1),
(354, 31, 42, 18, '2026-03-05', '10:00:00', '12:00:00', 0),
(355, 31, 42, 18, '2026-03-12', '10:00:00', '12:00:00', 0),
(356, 31, 42, 18, '2026-03-19', '10:00:00', '12:00:00', 0),
(357, 31, 42, 18, '2026-03-26', '10:00:00', '12:00:00', 0),
(358, 31, 42, 18, '2026-04-02', '10:00:00', '12:00:00', 0),
(359, 31, 42, 18, '2026-04-09', '10:00:00', '12:00:00', 1),
(360, 33, 43, 19, '2026-03-04', '10:00:00', '12:00:00', 0),
(361, 33, 43, 19, '2026-03-11', '10:00:00', '12:00:00', 0),
(362, 33, 43, 19, '2026-03-18', '10:00:00', '12:00:00', 0),
(363, 33, 43, 19, '2026-03-25', '10:00:00', '12:00:00', 0),
(364, 33, 43, 19, '2026-04-01', '10:00:00', '12:00:00', 0),
(365, 33, 43, 19, '2026-04-08', '10:00:00', '12:00:00', 1),
(366, 34, 43, 19, '2026-03-05', '14:00:00', '16:00:00', 0),
(367, 34, 43, 19, '2026-03-12', '14:00:00', '16:00:00', 0),
(368, 34, 43, 19, '2026-03-19', '14:00:00', '16:00:00', 0),
(369, 34, 43, 19, '2026-03-26', '14:00:00', '16:00:00', 0),
(370, 34, 43, 19, '2026-04-02', '14:00:00', '16:00:00', 0),
(371, 34, 43, 19, '2026-04-09', '14:00:00', '16:00:00', 1),
(372, 30, 40, 18, '2026-03-05', '08:00:00', '10:00:00', 0),
(373, 30, 40, 18, '2026-03-12', '08:00:00', '10:00:00', 0),
(374, 30, 40, 18, '2026-03-19', '08:00:00', '10:00:00', 0),
(375, 30, 40, 18, '2026-03-26', '08:00:00', '10:00:00', 0),
(376, 30, 40, 18, '2026-04-02', '08:00:00', '10:00:00', 0),
(377, 30, 40, 18, '2026-04-09', '08:00:00', '10:00:00', 1),
(378, 31, 40, 18, '2026-03-06', '10:00:00', '12:00:00', 0),
(379, 31, 40, 18, '2026-03-13', '10:00:00', '12:00:00', 0),
(380, 31, 40, 18, '2026-03-20', '10:00:00', '12:00:00', 0),
(381, 31, 40, 18, '2026-03-27', '10:00:00', '12:00:00', 0),
(382, 31, 40, 18, '2026-04-03', '10:00:00', '12:00:00', 0),
(383, 31, 40, 18, '2026-04-10', '10:00:00', '12:00:00', 1),
(384, 33, 41, 19, '2026-03-05', '10:00:00', '12:00:00', 0),
(385, 33, 41, 19, '2026-03-12', '10:00:00', '12:00:00', 0),
(386, 33, 41, 19, '2026-03-19', '10:00:00', '12:00:00', 0),
(387, 33, 41, 19, '2026-03-26', '10:00:00', '12:00:00', 0),
(388, 33, 41, 19, '2026-04-02', '10:00:00', '12:00:00', 0),
(389, 33, 41, 19, '2026-04-09', '10:00:00', '12:00:00', 1),
(390, 34, 41, 19, '2026-03-06', '14:00:00', '16:00:00', 0),
(391, 34, 41, 19, '2026-03-13', '14:00:00', '16:00:00', 0),
(392, 34, 41, 19, '2026-03-20', '14:00:00', '16:00:00', 0),
(393, 34, 41, 19, '2026-03-27', '14:00:00', '16:00:00', 0),
(394, 34, 41, 19, '2026-04-03', '14:00:00', '16:00:00', 0),
(395, 34, 41, 19, '2026-04-10', '14:00:00', '16:00:00', 1),
(396, 30, 44, 18, '2026-03-06', '08:00:00', '10:00:00', 0),
(397, 30, 44, 18, '2026-03-13', '08:00:00', '10:00:00', 0),
(398, 30, 44, 18, '2026-03-20', '08:00:00', '10:00:00', 0),
(399, 30, 44, 18, '2026-03-27', '08:00:00', '10:00:00', 0),
(400, 30, 44, 18, '2026-04-03', '08:00:00', '10:00:00', 0),
(401, 30, 44, 18, '2026-04-10', '08:00:00', '10:00:00', 1),
(402, 31, 44, 18, '2026-03-07', '10:00:00', '12:00:00', 0),
(403, 31, 44, 18, '2026-03-14', '10:00:00', '12:00:00', 0),
(404, 31, 44, 18, '2026-03-21', '10:00:00', '12:00:00', 0),
(405, 31, 44, 18, '2026-03-28', '10:00:00', '12:00:00', 0),
(406, 31, 44, 18, '2026-04-04', '10:00:00', '12:00:00', 0),
(407, 31, 44, 18, '2026-04-11', '10:00:00', '12:00:00', 1),
(408, 33, 45, 19, '2026-03-06', '10:00:00', '12:00:00', 0),
(409, 33, 45, 19, '2026-03-13', '10:00:00', '12:00:00', 0),
(410, 33, 45, 19, '2026-03-20', '10:00:00', '12:00:00', 0),
(411, 33, 45, 19, '2026-03-27', '10:00:00', '12:00:00', 0),
(412, 33, 45, 19, '2026-04-03', '10:00:00', '12:00:00', 0),
(413, 33, 45, 19, '2026-04-10', '10:00:00', '12:00:00', 1),
(414, 34, 45, 19, '2026-03-07', '14:00:00', '16:00:00', 0),
(415, 34, 45, 19, '2026-03-14', '14:00:00', '16:00:00', 0),
(416, 34, 45, 19, '2026-03-21', '14:00:00', '16:00:00', 0),
(417, 34, 45, 19, '2026-03-28', '14:00:00', '16:00:00', 0),
(418, 34, 45, 19, '2026-04-04', '14:00:00', '16:00:00', 0),
(419, 34, 45, 19, '2026-04-11', '14:00:00', '16:00:00', 1);

-- --------------------------------------------------------

--
-- Structure de la table `SECRETAIRE`
--

CREATE TABLE `SECRETAIRE` (
  `ID` int(11) NOT NULL,
  `ID_UTILISATEUR` varchar(68) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `SECRETAIRE`
--

INSERT INTO `SECRETAIRE` (`ID`, `ID_UTILISATEUR`) VALUES
(2, '124598392'),
(3, '12594351'),
(4, '12900004');

-- --------------------------------------------------------

--
-- Structure de la table `UTILISATEUR`
--

CREATE TABLE `UTILISATEUR` (
  `ID` int(11) NOT NULL,
  `PRENOM` varchar(35) DEFAULT NULL,
  `NOM` varchar(35) DEFAULT NULL,
  `MOT_DE_PASSE` varchar(255) DEFAULT NULL,
  `TELEPHONE` varchar(35) DEFAULT NULL,
  `EMAIL_UNIVERSITAIRE` varchar(50) DEFAULT NULL,
  `ROLES` varchar(35) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `UTILISATEUR`
--

INSERT INTO `UTILISATEUR` (`ID`, `PRENOM`, `NOM`, `MOT_DE_PASSE`, `TELEPHONE`, `EMAIL_UNIVERSITAIRE`, `ROLES`) VALUES
(1001, 'Jean', 'Dupont', '$2b$10$zRg/LTe0eOZXGauxPhxCq.ek4wlMC5rd6USE9ylnkUhVS268usIhW', '0612345678', 'jean.dupont@univ.fr', 'etudiant'),
(1002, 'Marie', 'Martin', '$2b$10$i/W4nxU5PUL2zhZgCkdYCunhWw75b.tWXSdPvisLK4RwefWpJrSnS', '0623456789', 'marie.martin@univ.fr', 'enseignant'),
(1003, 'Pierre', 'Bernard', '$2b$10$E17s4v/0S4.4rKqbL4wUTeeUeyzraHkRPicjSvkdhOEl9Y9501vc.', '0634567890', 'pierre.bernard@univ.fr', 'responsable'),
(12502231, 'Gandhi', 'Djuna', '$2b$10$pYlhWMImiTRlXHvCr7gp6eHJYfoAeoK1b8OgLG.CUNUrl6JnsXcd.', '+33 612458745', 'Gandhi.Djuna@etu.univ-lyon1.fr', 'ADMINISTRATEUR'),
(12537184, 'Killian', 'Duboucher', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '+33655498654', 'killian.duboucher@etu.univ-lyon1.fr', 'ETUDIANT'),
(12594348, 'Jean', 'Dujardin', '$2b$10$EAJ926tEPp0E3RVef8nLz.jTPB78Lb80a/YiZuNDHFxsB78hpkxnG', '+33 651148422', 'jeandujardin@gmail.com', 'RESPONSABLE,ENSEIGNANT'),
(12594349, 'Amelie', 'Girard', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '0617070707', 'amelie.girard@etu.univ.fr', 'ENSEIGNANT'),
(12594350, 'Thibault', 'Dupuis', 'password123', '0618080808', 'thibault.dupuis@etu.univ.fr', 'ENSEIGNANT'),
(12594351, 'Sophie', 'Laurent', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '0619090909', 'sophie.laurent@etu.univ.fr', 'SECRETAIRE'),
(12594352, 'Mathieu', 'Morel', 'password123', '0620101010', 'mathieu.morel@etu.univ.fr', 'RESPONSABLE'),
(12605832, 'Milan', 'Trzepalkowski', '$2b$10$BrzcCCC1Op.TMOb44lhLDuvM..kBOepCIRdfFoCZNe9OhXIS4Lc7q', '+33 098748484', 'trzepalkowskimilan@gmail.com', 'etudiant'),
(12607837, 'Michel', 'Pont', '$2b$10$kWjT6SSCM9TFLNUvvRNX7uGTTTbdduxzAh3o6YZkfVPBUGRQrqLeG', '+33 712547896', 'michel.pont@etu.univ-lyon1.fr', 'ETUDIANT'),
(12621725, 'Yanis', 'Loine', '$2b$10$MKQbHubM4J1iF/mYHb2HLOCNU8tiA0uDV7bch9/pZSFZZB1S0B55W', '+33 07 63 63 56 78', 'yanis.loine@etu.univ-lyon1.fr', 'etudiant'),
(12634379, 'Killian', 'Duboucher', '$2b$10$clRJ1Qo9tQQ1zDb9JJrPJeaQ01U/gQ99HOV3w1.xRT/HeI0hWxfm.', '+33 000000000000', 'killian.duboucher@outlook.fr', 'etudiant'),
(12639411, 'Paul', 'Dupont', '$2b$10$ZEKqKAwsF/8/sr/GekjoXuvYV3wvz2DROUvSUs1xGW7OMhjm7Pe5q', '+33 06544822', 'pauldupont@gmail.com', 'ETUDIANT'),
(12642732, 'Nathan', 'Priano', '$2b$10$uLFZo89Uz8IzT8tQ79S2s.pki12CdB3YF7AEDHJT07mcdepNMNm2O', '+ 33659454964646', 'nathan.priano@etu.univ-lyon1.fr', 'etudiant'),
(12650001, 'Nadia', 'Leroy', 'password123', '0600000001', 'nadia.leroy@etu.univ.fr', 'ETUDIANT'),
(12650002, 'Samir', 'Benoit', 'password123', '0600000002', 'samir.benoit@etu.univ.fr', 'ETUDIANT'),
(12650003, 'Ines', 'Morel', 'password123', '0600000003', 'ines.morel@etu.univ.fr', 'ETUDIANT'),
(12650004, 'Lucas', 'Garnier', 'password123', '0600000004', 'lucas.garnier@etu.univ.fr', 'ETUDIANT'),
(12650005, 'Aya', 'Fontaine', 'password123', '0600000005', 'aya.fontaine@etu.univ.fr', 'ETUDIANT'),
(12650006, 'Hugo', 'Perrot', 'password123', '0600000006', 'hugo.perrot@etu.univ.fr', 'ETUDIANT'),
(12650007, 'Lea', 'Marchand', 'password123', '0600000007', 'lea.marchand@etu.univ.fr', 'ETUDIANT'),
(12650008, 'Rayan', 'Picard', 'password123', '0600000008', 'rayan.picard@etu.univ.fr', 'ETUDIANT'),
(12650009, 'Emma', 'Caron', 'password123', '0600000009', 'emma.caron@etu.univ.fr', 'ETUDIANT'),
(12650010, 'Yanis', 'Dubois', 'password123', '0600000010', 'yanis.dubois@etu.univ.fr', 'ETUDIANT'),
(12650011, 'Chloe', 'Legrand', 'password123', '0600000011', 'chloe.legrand@etu.univ.fr', 'ETUDIANT'),
(12650012, 'Noah', 'Renard', 'password123', '0600000012', 'noah.renard@etu.univ.fr', 'ETUDIANT'),
(12650013, 'Manon', 'Lambert', 'password123', '0600000013', 'manon.lambert@etu.univ.fr', 'ETUDIANT'),
(12650014, 'Ilyes', 'Bonnet', 'password123', '0600000014', 'ilyes.bonnet@etu.univ.fr', 'ETUDIANT'),
(12650015, 'Sarah', 'Philippe', 'password123', '0600000015', 'sarah.philippe@etu.univ.fr', 'ETUDIANT'),
(12650016, 'Adam', 'Bailly', 'password123', '0600000016', 'adam.bailly@etu.univ.fr', 'ETUDIANT'),
(12650017, 'Jade', 'Roussel', 'password123', '0600000017', 'jade.roussel@etu.univ.fr', 'ETUDIANT'),
(12650018, 'Mehdi', 'Lemoine', 'password123', '0600000018', 'mehdi.lemoine@etu.univ.fr', 'ETUDIANT'),
(12650019, 'Lina', 'Baron', 'password123', '0600000019', 'lina.baron@etu.univ.fr', 'ETUDIANT'),
(12650020, 'Theo', 'Colin', 'password123', '0600000020', 'theo.colin@etu.univ.fr', 'ETUDIANT'),
(12650021, 'Nora', 'Perrin', 'password123', '0600000021', 'nora.perrin@etu.univ.fr', 'ETUDIANT'),
(12650022, 'Kylian', 'Arnaud', 'password123', '0600000022', 'kylian.arnaud@etu.univ.fr', 'ETUDIANT'),
(12650023, 'Louna', 'Chevalier', 'password123', '0600000023', 'louna.chevalier@etu.univ.fr', 'ETUDIANT'),
(12650024, 'Imran', 'Riviere', 'password123', '0600000024', 'imran.riviere@etu.univ.fr', 'ETUDIANT'),
(12650025, 'Eva', 'Faure', 'password123', '0600000025', 'eva.faure@etu.univ.fr', 'ETUDIANT'),
(12650026, 'Hassan', 'Lacroix', 'password123', '0600000026', 'hassan.lacroix@etu.univ.fr', 'ETUDIANT'),
(12650027, 'Maya', 'Aubert', 'password123', '0600000027', 'maya.aubert@etu.univ.fr', 'ETUDIANT'),
(12650028, 'Bilal', 'Dumont', 'password123', '0600000028', 'bilal.dumont@etu.univ.fr', 'ETUDIANT'),
(12650029, 'Elsa', 'Robin', 'password123', '0600000029', 'elsa.robin@etu.univ.fr', 'ETUDIANT'),
(12650030, 'Anis', 'Guillot', 'password123', '0600000030', 'anis.guillot@etu.univ.fr', 'ETUDIANT'),
(12650031, 'Lola', 'Meyer', 'password123', '0600000031', 'lola.meyer@etu.univ.fr', 'ETUDIANT'),
(12650032, 'Amir', 'Leclerc', 'password123', '0600000032', 'amir.leclerc@etu.univ.fr', 'ETUDIANT'),
(12650033, 'Zoe', 'Gaillard', 'password123', '0600000033', 'zoe.gaillard@etu.univ.fr', 'ETUDIANT'),
(12650034, 'Sofiane', 'Meunier', 'password123', '0600000034', 'sofiane.meunier@etu.univ.fr', 'ETUDIANT'),
(12650035, 'Alicia', 'Bourgeois', 'password123', '0600000035', 'alicia.bourgeois@etu.univ.fr', 'ETUDIANT'),
(12650037, 'Luna', 'Bertrand', 'password123', '0600000037', 'luna.bertrand@etu.univ.fr', 'ETUDIANT'),
(12650038, 'Karim', 'Rousseau', 'password123', '0600000038', 'karim.rousseau@etu.univ.fr', 'ETUDIANT'),
(12650039, 'Amira', 'Blanc', 'password123', '0600000039', 'amira.blanc@etu.univ.fr', 'ETUDIANT'),
(12650040, 'Axel', 'Guerin', 'password123', '0600000040', 'axel.guerin@etu.univ.fr', 'ETUDIANT'),
(12650041, 'Lili', 'Muller', 'password123', '0600000041', 'lili.muller@etu.univ.fr', 'ETUDIANT'),
(12650042, 'Youssef', 'Henry', 'password123', '0600000042', 'youssef.henry@etu.univ.fr', 'ETUDIANT'),
(12650043, 'Clara', 'Roussel', 'password123', '0600000043', 'clara.roussel@etu.univ.fr', 'ETUDIANT'),
(12650044, 'Amine', 'Nicolas', 'password123', '0600000044', 'amine.nicolas@etu.univ.fr', 'ETUDIANT'),
(12650045, 'Anais', 'Perrin', 'password123', '0600000045', 'anais.perrin@etu.univ.fr', 'ETUDIANT'),
(12650046, 'Romain', 'Morel', 'password123', '0600000046', 'romain.morel@etu.univ.fr', 'ETUDIANT'),
(12650047, 'Juliette', 'Girard', 'password123', '0600000047', 'juliette.girard@etu.univ.fr', 'ETUDIANT'),
(12650048, 'Nassim', 'Andre', 'password123', '0600000048', 'nassim.andre@etu.univ.fr', 'ETUDIANT'),
(12650049, 'Oceane', 'Mercier', 'password123', '0600000049', 'oceane.mercier@etu.univ.fr', 'ETUDIANT'),
(12650050, 'Maxime', 'Boyer', 'password123', '0600000050', 'maxime.boyer@etu.univ.fr', 'ETUDIANT'),
(12650051, 'Margot', 'Lopez', 'password123', '0600000051', 'margot.lopez@etu.univ.fr', 'ETUDIANT'),
(12650052, 'Samy', 'Gonzalez', 'password123', '0600000052', 'samy.gonzalez@etu.univ.fr', 'ETUDIANT'),
(12650053, 'Valentine', 'Martinez', 'password123', '0600000053', 'valentine.martinez@etu.univ.fr', 'ETUDIANT'),
(12650054, 'Ibrahim', 'Sanchez', 'password123', '0600000054', 'ibrahim.sanchez@etu.univ.fr', 'ETUDIANT'),
(12650055, 'Camille', 'Fernandez', 'password123', '0600000055', 'camille.fernandez@etu.univ.fr', 'ETUDIANT'),
(12650056, 'Malik', 'Rodriguez', 'password123', '0600000056', 'malik.rodriguez@etu.univ.fr', 'ETUDIANT'),
(12650057, 'Louise', 'Perez', 'password123', '0600000057', 'louise.perez@etu.univ.fr', 'ETUDIANT'),
(12650058, 'Rayane', 'Martin', 'password123', '0600000058', 'rayane.martin@etu.univ.fr', 'ETUDIANT'),
(12650059, 'Elise', 'Leroy', 'password123', '0600000059', 'elise.leroy@etu.univ.fr', 'ETUDIANT'),
(12650060, 'Zakaria', 'Colin', 'password123', '0600000060', 'zakaria.colin@etu.univ.fr', 'ETUDIANT'),
(12650061, 'Mathilde', 'Caron', 'password123', '0600000061', 'mathilde.caron@etu.univ.fr', 'ETUDIANT'),
(12650062, 'Hamza', 'Vidal', 'password123', '0600000062', 'hamza.vidal@etu.univ.fr', 'ETUDIANT'),
(12650063, 'Clemence', 'Picard', 'password123', '0600000063', 'clemence.picard@etu.univ.fr', 'ETUDIANT'),
(12650064, 'Ismail', 'Roger', 'password123', '0600000064', 'ismail.roger@etu.univ.fr', 'ETUDIANT'),
(12650065, 'Pauline', 'Faure', 'password123', '0600000065', 'pauline.faure@etu.univ.fr', 'ETUDIANT'),
(12650066, 'Adrien', 'Renaud', 'password123', '0600000066', 'adrien.renaud@etu.univ.fr', 'ETUDIANT'),
(12650068, 'Mehdi', 'Dupuis', 'password123', '0600000068', 'mehdi.dupuis@etu.univ.fr', 'ETUDIANT'),
(12650069, 'Laura', 'Leclerc', 'password123', '0600000069', 'laura.leclerc@etu.univ.fr', 'ETUDIANT'),
(12650070, 'Moussa', 'Clement', 'password123', '0600000070', 'moussa.clement@etu.univ.fr', 'ETUDIANT'),
(12650071, 'Justine', 'Olivier', 'password123', '0600000071', 'justine.olivier@etu.univ.fr', 'ETUDIANT'),
(12650072, 'Yacine', 'Bourgeois', 'password123', '0600000072', 'yacine.bourgeois@etu.univ.fr', 'ETUDIANT'),
(12650073, 'Alice', 'Renard', 'password123', '0600000073', 'alice.renard@etu.univ.fr', 'ETUDIANT'),
(12650074, 'Sofian', 'Arnaud', 'password123', '0600000074', 'sofian.arnaud@etu.univ.fr', 'ETUDIANT'),
(12650075, 'Helene', 'Meunier', 'password123', '0600000075', 'helene.meunier@etu.univ.fr', 'ETUDIANT'),
(12650076, 'Samir', 'Lemoine', 'password123', '0600000076', 'samir.lemoine@etu.univ.fr', 'ETUDIANT'),
(12650077, 'Aurore', 'Garnier', 'password123', '0600000077', 'aurore.garnier@etu.univ.fr', 'ETUDIANT'),
(12650078, 'Kamel', 'Fabre', 'password123', '0600000078', 'kamel.fabre@etu.univ.fr', 'ETUDIANT'),
(12650079, 'Marion', 'Dumas', 'password123', '0600000079', 'marion.dumas@etu.univ.fr', 'ETUDIANT'),
(12650080, 'Walid', 'Barbier', 'password123', '0600000080', 'walid.barbier@etu.univ.fr', 'ETUDIANT'),
(12674134, 'mathieu', 'seillier', '$2b$10$qVB3LorAo7s1TdfLydW6l.kIJzNAAZHUx.kFiSK.yYo0lc8z5iL3G', '+33 054845548949', 'mathieu.seiller@etu.univ-lyon1.fr', 'etudiant'),
(12692619, 'test', 'test', '$2b$10$/djUI.0ssQQCG0zf6OTiVOZjfoKB41VRCNMYEPQpxwPqXwdcCmjjO', '+33 12 34 56 78', 'test@gmail.com', ''),
(12800001, 'Alice', 'Moreau', '$2b$10$Y..SjjHabb.NICNjCs7QiuHXdJJo.4HMrr4kxbJSVvTl3lItP7lq.', '0698765432', 'alice.moreau@univ.fr', 'etudiant'),
(12800002, 'François', 'Petit', '$2b$10$QQ9OuZ.0MzmFdP7fgpMQz.k/UFYAh6kiarEPuyHXS7W2EqH7PhWda', '0687654321', 'francois.petit@univ.fr', 'enseignant'),
(12800003, 'Claire', 'Durand', '$2b$10$z3JxzDVFMF1ZvZjtz.b62.8UP28x36UTsAY4HPSGeqPFj7pjnnwFS', '0676543210', 'claire.durand@univ.fr', 'responsable'),
(12900001, 'Alice', 'Moreau', '$2b$10$7QuhNk6YKrHkbYyc6da43eC/i6.gNr0YrydukgT7syCalsID0N996', '0698765432', 'alice.moreau@univ.fr', 'etudiant'),
(12900002, 'François', 'Petit', '$2b$10$tlDZ5hVs6ac/mEPxRuYI0uznPfyx44qtD8tbYg/.hkCmAEn5STJBq', '0687654321', 'francois.petit@univ.fr', 'enseignant'),
(12900003, 'Claire', 'Durand', '$2b$10$tqh4Cyk0XiAsjWiyQGt1BurTKIhU11exTD25NWNz9zD10OMyvzYV6', '0676543210', 'claire.durand@univ.fr', 'responsable'),
(12900004, 'Thomas', 'Roux', '$2b$10$E/WwEoSsIJp/6rYynAOmseuwqtGoQfxOebz/vf4skNkF/07.rMYdO', '0665432109', 'thomas.roux@univ.fr', 'secretaire'),
(12458389, 'Marc', 'four', 'test', '+33 0654548', 'marc@etu.univ-lyon1.fr', 'ETUDIANT'),
(12458390, 'Marie', 'Dupont', 'password123', '0612345678', 'marie.dupont@univ.fr', 'ENSEIGNANT'),
(12458391, 'Jean', 'Martin', 'password123', '0623456789', 'jean.martin@univ.fr', 'ENSEIGNANT'),
(12458392, 'Sophie', 'Bernard', 'password123', '0634567890', 'sophie.bernard@univ.fr', 'SECRETAIRE'),
(12458393, 'Pierre', 'Dubois', 'password123', '0645678901', 'pierre.dubois@univ.fr', 'RESPONSABLE'),
(12458395, 'Emma', 'Roux', 'password123', '0667890123', 'emma.roux@etu.univ.fr', 'ETUDIANT'),
(12458396, 'Hugo', 'Moreau', 'password123', '0678901234', 'hugo.moreau@etu.univ.fr', 'ETUDIANT'),
(12458397, 'Léa', 'Simon', 'password123', '0689012345', 'lea.simon@etu.univ.fr', 'ETUDIANT'),
(12458398, 'Thomas', 'Laurent', 'password123', '0690123456', 'thomas.laurent@etu.univ.fr', 'ETUDIANT'),
(12458399, 'Chloé', 'Lefebvre', 'password123', '0601234567', 'chloe.lefebvre@etu.univ.fr', 'ETUDIANT'),
(12458400, 'Antoine', 'Lefevre', 'password123', '0610000000', 'antoine.lefevre@etu.univ.fr', 'ETUDIANT'),
(12458401, 'Camille', 'Morel', 'password123', '0611111111', 'camille.morel@etu.univ.fr', 'ETUDIANT'),
(12458402, 'Maxime', 'Petit', 'password123', '0612222222', 'maxime.petit@etu.univ.fr', 'ETUDIANT'),
(12458403, 'Clara', 'Dupuis', 'password123', '0613333333', 'clara.dupuis@etu.univ.fr', 'ETUDIANT'),
(12458404, 'Julien', 'Martin', 'password123', '0614444444', 'julien.martin@etu.univ.fr', 'ETUDIANT'),
(12458405, 'Alice', 'Laurent', 'password123', '0615555555', 'alice.laurent@etu.univ.fr', 'ETUDIANT'),
(12458406, 'Nicolas', 'Simon', 'password123', '0616666666', 'nicolas.simon@etu.univ.fr', 'ETUDIANT'),
(12458407, 'Laura', 'Roux', 'password123', '0617777777', 'laura.roux@etu.univ.fr', 'ETUDIANT'),
(12458408, 'Damien', 'Dubois', 'password123', '0618888888', 'damien.dubois@etu.univ.fr', 'ETUDIANT'),
(12458409, 'Pauline', 'Bernard', 'password123', '0619999999', 'pauline.bernard@etu.univ.fr', 'ETUDIANT'),
(12458410, 'Claire', 'Durand', 'password123', '0621111111', 'claire.durand@univ.fr', 'ENSEIGNANT'),
(12458411, 'Thomas', 'Leroy', 'password123', '0622222222', 'thomas.leroy@univ.fr', 'ENSEIGNANT'),
(12458412, 'Marie', 'Dupont', 'password123', '0612345678', 'marie.dupont@univ.fr', 'ENSEIGNANT'),
(12458413, 'Jean', 'Martin', 'password123', '0623456789', 'jean.martin@univ.fr', 'ENSEIGNANT'),
(12458414, 'Sophie', 'Bernard', 'password123', '0634567890', 'sophie.bernard@univ.fr', 'SECRETAIRE'),
(12458415, 'Pierre', 'Dubois', 'password123', '0645678901', 'pierre.dubois@univ.fr', 'RESPONSABLE'),
(12458416, 'Lucas', 'Petit', 'password123', '0656789012', 'lucas.petit@etu.univ.fr', 'ETUDIANT'),
(12458417, 'Emma', 'Roux', 'password123', '0667890123', 'emma.roux@etu.univ.fr', 'ETUDIANT'),
(12458418, 'Hugo', 'Moreau', 'password123', '0678901234', 'hugo.moreau@etu.univ.fr', 'ETUDIANT'),
(12458419, 'Léa', 'Simon', 'password123', '0689012345', 'lea.simon@etu.univ.fr', 'ETUDIANT'),
(12458420, 'Thomas', 'Laurent', 'password123', '0690123456', 'thomas.laurent@etu.univ.fr', 'ETUDIANT'),
(12458421, 'Chloé', 'Lefebvre', 'password123', '0601234567', 'chloe.lefebvre@etu.univ.fr', 'ETUDIANT'),
(12458422, 'Elodie', 'Faure', 'password123', '0611010101', 'elodie.faure@etu.univ.fr', 'ETUDIANT'),
(12458423, 'Benjamin', 'Carre', 'password123', '0612020202', 'benjamin.carre@etu.univ.fr', 'ETUDIANT'),
(12458424, 'Marine', 'Blanc', 'password123', '0613030303', 'marine.blanc@etu.univ.fr', 'ETUDIANT'),
(12458425, 'Julien', 'Renaud', 'password123', '0614040404', 'julien.renaud@etu.univ.fr', 'ETUDIANT'),
(12458426, 'Cecile', 'Noel', 'password123', '0615050505', 'cecile.noel@etu.univ.fr', 'ETUDIANT'),
(12458427, 'Marc', 'Lemoine', 'password123', '0616060606', 'marc.lemoine@etu.univ.fr', 'ETUDIANT'),
(12458500, 'Thomas', 'Leclerc', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '0612345678', 'thomas.leclerc@etu.univ.fr', 'ETUDIANT');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `ABSENCE`
--
ALTER TABLE `ABSENCE`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `IDX_ABSENCE_ETUDIANT` (`ID_ETUDIANT`);

--
-- Index pour la table `ANNEE_FORMATION`
--
ALTER TABLE `ANNEE_FORMATION`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `IDX_ANNEE_FORMATION` (`ID_FORMATION`);

--
-- Index pour la table `CONTACT_URGENCE`
--
ALTER TABLE `CONTACT_URGENCE`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_CONTACT_ETUDIANT` (`ID_ETUDIANT`);

--
-- Index pour la table `COURS`
--
ALTER TABLE `COURS`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_COURS_ENSEIGNANT` (`ID_ENSEIGNANT`);

--
-- Index pour la table `ENSEIGNANT`
--
ALTER TABLE `ENSEIGNANT`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_ENSEIGNANT_UTILISATEUR` (`ID_UTILISATEUR`);

--
-- Index pour la table `ETUDIANT`
--
ALTER TABLE `ETUDIANT`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `IDX_ETUDIANT_UTILISATEUR` (`ID_UTILISATEUR`),
  ADD KEY `IDX_ETUDIANT_GROUPE` (`ID_GROUPE`);

--
-- Index pour la table `FORMATION`
--
ALTER TABLE `FORMATION`
  ADD PRIMARY KEY (`ID`);

--
-- Index pour la table `GROUPE`
--
ALTER TABLE `GROUPE`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_GROUPE_ANNEE_FORMATION` (`ID_ANNEE_FORMATION`);

--
-- Index pour la table `JUSTIFICATIF`
--
ALTER TABLE `JUSTIFICATIF`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_JUSTIFICATIF_SECRETAIRE` (`ID_SECRETAIRE`),
  ADD KEY `IDX_JUSTIFICATIF_ABSENCE` (`ID_ABSENCE`);

--
-- Index pour la table `NOTIFICATION`
--
ALTER TABLE `NOTIFICATION`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `IDX_CONVOCATION_ETUDIANT` (`ID_ETUDIANT`);

--
-- Index pour la table `PARAMETRES`
--
ALTER TABLE `PARAMETRES`
  ADD PRIMARY KEY (`ID`);

--
-- Index pour la table `RESPONSABLE_ANNEE`
--
ALTER TABLE `RESPONSABLE_ANNEE`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_RESPONSABLE_UTILISATEUR` (`ID_UTILISATEUR`);

--
-- Index pour la table `RETARD`
--
ALTER TABLE `RETARD`
  ADD PRIMARY KEY (`ID`);

--
-- Index pour la table `SEANCE`
--
ALTER TABLE `SEANCE`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `FK_SEANCE_ENSEIGNANT` (`ID_ENSEIGNANT`),
  ADD KEY `IDX_SEANCE_COURS` (`ID_COURS`),
  ADD KEY `IDX_SEANCE_GROUPE` (`ID_GROUPE`);

--
-- Index pour la table `SECRETAIRE`
--
ALTER TABLE `SECRETAIRE`
  ADD PRIMARY KEY (`ID`);

--
-- Index pour la table `UTILISATEUR`
--
ALTER TABLE `UTILISATEUR`
  ADD PRIMARY KEY (`ID`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `ABSENCE`
--
ALTER TABLE `ABSENCE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=537;

--
-- AUTO_INCREMENT pour la table `ANNEE_FORMATION`
--
ALTER TABLE `ANNEE_FORMATION`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `CONTACT_URGENCE`
--
ALTER TABLE `CONTACT_URGENCE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT pour la table `COURS`
--
ALTER TABLE `COURS`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT pour la table `ENSEIGNANT`
--
ALTER TABLE `ENSEIGNANT`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT pour la table `ETUDIANT`
--
ALTER TABLE `ETUDIANT`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=187;

--
-- AUTO_INCREMENT pour la table `FORMATION`
--
ALTER TABLE `FORMATION`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT pour la table `GROUPE`
--
ALTER TABLE `GROUPE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

--
-- AUTO_INCREMENT pour la table `JUSTIFICATIF`
--
ALTER TABLE `JUSTIFICATIF`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `NOTIFICATION`
--
ALTER TABLE `NOTIFICATION`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT pour la table `PARAMETRES`
--
ALTER TABLE `PARAMETRES`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `RESPONSABLE_ANNEE`
--
ALTER TABLE `RESPONSABLE_ANNEE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `RETARD`
--
ALTER TABLE `RETARD`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=192;

--
-- AUTO_INCREMENT pour la table `SEANCE`
--
ALTER TABLE `SEANCE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=420;

--
-- AUTO_INCREMENT pour la table `SECRETAIRE`
--
ALTER TABLE `SECRETAIRE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `UTILISATEUR`
--
ALTER TABLE `UTILISATEUR`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12458501;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `ABSENCE`
--
ALTER TABLE `ABSENCE`
  ADD CONSTRAINT `FK_ABSENCE_ETUDIANT` FOREIGN KEY (`ID_ETUDIANT`) REFERENCES `ETUDIANT` (`ID`);

--
-- Contraintes pour la table `ANNEE_FORMATION`
--
ALTER TABLE `ANNEE_FORMATION`
  ADD CONSTRAINT `FK_ANNEE_FORMATION_FORMATION` FOREIGN KEY (`ID_FORMATION`) REFERENCES `FORMATION` (`ID`);

--
-- Contraintes pour la table `COURS`
--
ALTER TABLE `COURS`
  ADD CONSTRAINT `FK_COURS_ENSEIGNANT` FOREIGN KEY (`ID_ENSEIGNANT`) REFERENCES `ENSEIGNANT` (`ID`);

--
-- Contraintes pour la table `ETUDIANT`
--
ALTER TABLE `ETUDIANT`
  ADD CONSTRAINT `FK_ETUDIANT_GROUPE` FOREIGN KEY (`ID_GROUPE`) REFERENCES `GROUPE` (`ID`);

--
-- Contraintes pour la table `GROUPE`
--
ALTER TABLE `GROUPE`
  ADD CONSTRAINT `FK_GROUPE_ANNEE_FORMATION` FOREIGN KEY (`ID_ANNEE_FORMATION`) REFERENCES `ANNEE_FORMATION` (`ID`);

--
-- Contraintes pour la table `JUSTIFICATIF`
--
ALTER TABLE `JUSTIFICATIF`
  ADD CONSTRAINT `FK_JUSTIFICATIF_ABSENCE` FOREIGN KEY (`ID_ABSENCE`) REFERENCES `ABSENCE` (`ID`) ON DELETE CASCADE,
  ADD CONSTRAINT `FK_JUSTIFICATIF_SECRETAIRE` FOREIGN KEY (`ID_SECRETAIRE`) REFERENCES `SECRETAIRE` (`ID`);

--
-- Contraintes pour la table `NOTIFICATION`
--
ALTER TABLE `NOTIFICATION`
  ADD CONSTRAINT `FK_CONVOCATION_ETUDIANT` FOREIGN KEY (`ID_ETUDIANT`) REFERENCES `ETUDIANT` (`ID`);

--
-- Contraintes pour la table `SEANCE`
--
ALTER TABLE `SEANCE`
  ADD CONSTRAINT `FK_SEANCE_COURS` FOREIGN KEY (`ID_COURS`) REFERENCES `COURS` (`ID`),
  ADD CONSTRAINT `FK_SEANCE_ENSEIGNANT` FOREIGN KEY (`ID_ENSEIGNANT`) REFERENCES `ENSEIGNANT` (`ID`),
  ADD CONSTRAINT `FK_SEANCE_GROUPE` FOREIGN KEY (`ID_GROUPE`) REFERENCES `GROUPE` (`ID`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;


--
-- Index pour la table `PASSWORD_RESET_TOKENS`
--
ALTER TABLE `PASSWORD_RESET_TOKENS`
  ADD PRIMARY KEY (`ID`),
  ADD UNIQUE KEY `TOKEN` (`TOKEN`),
  ADD KEY `idx_token` (`TOKEN`),
  ADD KEY `idx_user_id` (`USER_ID`),
  ADD KEY `idx_expires_at` (`EXPIRES_AT`);

--
-- AUTO_INCREMENT pour la table `PASSWORD_RESET_TOKENS`
--
ALTER TABLE `PASSWORD_RESET_TOKENS`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;
