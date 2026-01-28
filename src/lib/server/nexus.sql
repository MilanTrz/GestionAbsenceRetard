-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : dim. 25 jan. 2026 à 08:15
-- Version du serveur : 10.11.13-MariaDB-0ubuntu0.24.04.1
-- Version de PHP : 8.3.29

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
  `ID_SEANCE` int(11) DEFAULT NULL,
  `TYPE_ABSENCE` varchar(45) DEFAULT NULL,
  `DATE_SAISIE` timestamp NULL DEFAULT current_timestamp(),
  `SAISIE_PAR` varchar(45) DEFAULT NULL,
  `MOTIF` varchar(45) DEFAULT NULL,
  `IMPACT_EVALUATION` smallint(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ABSENCE`
--

INSERT INTO `ABSENCE` (`ID`, `ID_ETUDIANT`, `ID_SEANCE`, `TYPE_ABSENCE`, `DATE_SAISIE`, `SAISIE_PAR`, `MOTIF`, `IMPACT_EVALUATION`) VALUES
(123, 62, 23, 'Non justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Grippe espagnole', 1),
(124, 63, 24, 'Justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Maladie', 0),
(125, 64, 25, 'Non justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Grippe espagnole', 1),
(126, 65, 26, 'Justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Rendez-vous', 0),
(127, 62, 23, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(128, 63, 23, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(129, 64, 23, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(130, 65, 24, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Réveil tardif', 0),
(131, 66, 24, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 1),
(132, 67, 25, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Rendez-vous médical', 0),
(133, 68, 26, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(134, 69, 27, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(135, 70, 28, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(136, 71, 27, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 1),
(137, 72, 29, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 0),
(138, 73, 30, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Retard bus', 0),
(139, 74, 31, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(140, 75, 32, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(141, 76, 33, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(142, 77, 34, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 0),
(143, 78, 47, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(144, 79, 48, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Retard métro', 0),
(145, 80, 49, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(146, 81, 50, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 0),
(147, 62, 71, 'Justifiée', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(148, 82, 107, 'Absence', '2026-01-13 08:30:00', 'Jean Dujardin', 'Maladie', 1),
(149, 83, 108, 'Justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Raison médicale', 0),
(150, 84, 109, 'Non justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Absence injustifiée', 1),
(151, 85, 110, 'Justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Transport en retard', 0),
(152, 86, 111, 'Absence', '2026-01-13 08:30:00', 'Jean Dujardin', 'Personnel', 1),
(153, 87, 112, 'Justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Rendez-vous', 0),
(154, 88, 107, 'Non justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Sans motif', 1),
(155, 89, 108, 'Absence', '2026-01-13 08:30:00', 'Jean Dujardin', 'Maladie', 1),
(156, 74, 109, 'Justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Réveil tardif', 0),
(157, 75, 110, 'Justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Raison familiale', 0),
(158, 76, 111, 'Absence', '2026-01-13 09:00:00', 'Jean Dujardin', 'Maladie', 1),
(159, 77, 112, 'Justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Problème de transport', 0),
(160, 78, 107, 'Non justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Absence sans justification', 1),
(161, 79, 108, 'Justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Raison médicale', 0),
(162, 80, 109, 'Absence', '2026-01-13 09:30:00', 'Jean Dujardin', 'Maladie', 1),
(163, 81, 110, 'Justifiée', '2026-01-13 09:30:00', 'Jean Dujardin', 'Bus en retard', 0);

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
(22, '124598413', 'Systemes');

-- --------------------------------------------------------

--
-- Structure de la table `ETUDIANT`
--

CREATE TABLE `ETUDIANT` (
  `ID` int(11) NOT NULL,
  `ID_UTILISATEUR` varchar(68) NOT NULL,
  `ID_GROUPE` int(11) DEFAULT NULL,
  `EN_ALTERNANCE` smallint(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ETUDIANT`
--

INSERT INTO `ETUDIANT` (`ID`, `ID_UTILISATEUR`, `ID_GROUPE`, `EN_ALTERNANCE`) VALUES
(62, '124598389', 32, 0),
(63, '124598394', 32, 0),
(64, '124598395', 33, 0),
(65, '124598396', 33, 0),
(66, '124598397', 34, 0),
(67, '124598398', 34, 0),
(68, '124598399', 35, 0),
(69, '124598400', 35, 0),
(70, '124598401', 36, 1),
(71, '124598402', 36, 0),
(72, '124598403', 37, 1),
(73, '124598404', 37, 0),
(74, '124598405', 38, 1),
(75, '124598406', 38, 1),
(76, '124598407', 39, 0),
(77, '124598408', 39, 1),
(78, '124598409', 40, 1),
(79, '12537184', 40, 1),
(80, '124598422', 41, 0),
(81, '124598423', 41, 1),
(82, '124598424', 38, 0),
(83, '124598425', 38, 0),
(84, '124598426', 39, 0),
(85, '124598427', 39, 0),
(86, '124598428', 40, 0),
(87, '124598429', 40, 0),
(88, '124598430', 41, 0),
(89, '124598431', 41, 1);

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
  `NOM` varchar(35) DEFAULT NULL,
  `ANNEE_UNIVERSITAIRE` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `GROUPE`
--

INSERT INTO `GROUPE` (`ID`, `ID_ANNEE_FORMATION`, `NUMERO_ANNEE`, `NOM`, `ANNEE_UNIVERSITAIRE`) VALUES
(1, 1, 1, 'L1-Groupe A', 2024),
(2, 1, 1, 'L1-Groupe B', 2024),
(5, 4, 1, 'M1-GroupeA', 2024),
(6, 4, 1, 'M1-GroupeB', 2024),
(25, 1, 1, 'L1 Info A', 2024),
(26, 1, 1, 'L1 Info B', 2024),
(27, 2, 2, 'L2 Info A', 2024),
(28, 2, 2, 'L2 Info B', 2024),
(29, 3, 3, 'L3 Info', 2024),
(30, 4, 1, 'M1 Info', 2024),
(31, 5, 2, 'M2 Info', 2024),
(32, 1, 1, 'L1A', 2025),
(33, 1, 1, 'L1B', 2025),
(34, 2, 2, 'L2A', 2025),
(35, 2, 2, 'L2B', 2025),
(36, 3, 3, 'L3A', 2025),
(37, 3, 3, 'L3B', 2025),
(38, 4, 1, 'M1A', 2025),
(39, 4, 1, 'M1B', 2025),
(40, 5, 2, 'M2A', 2025),
(41, 5, 2, 'M2B', 2025);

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
  `STATUT_VALIDATION` smallint(6) DEFAULT NULL,
  `VALIDEE_PAR` varchar(50) DEFAULT NULL,
  `DATE_VALIDATION` timestamp NULL DEFAULT NULL,
  `COMMENTAIRE` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
(7, 78, 'Jean Dujardin', '2026-01-14', 'Alerte(absences repetes)', 0, '', 'CONVOCATION'),
(8, 83, 'Jean Dujardin', '2026-01-15', 'Absences Repétés', 0, '', 'CONVOCATION');

-- --------------------------------------------------------

--
-- Structure de la table `PARAMETRES`
--

CREATE TABLE `PARAMETRES` (
  `SEUILALERTE` int(11) NOT NULL,
  `DELAISJUSTIFICATION` int(11) NOT NULL,
  `SEUILDERETARD` varchar(50) NOT NULL,
  `ID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `PARAMETRES`
--

INSERT INTO `PARAMETRES` (`SEUILALERTE`, `DELAISJUSTIFICATION`, `SEUILDERETARD`, `ID`) VALUES
(4, 5, '15%', 1);

-- --------------------------------------------------------

--
-- Structure de la table `RESPONSABLE_ANNEE`
--

CREATE TABLE `RESPONSABLE_ANNEE` (
  `ID` varchar(78) NOT NULL,
  `ID_UTILISATEUR` varchar(68) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `RESPONSABLE_ANNEE`
--

INSERT INTO `RESPONSABLE_ANNEE` (`ID`, `ID_UTILISATEUR`) VALUES
('3', '105'),
('1', '124598393'),
('2', '124598393'),
('4', '12594348'),
('7', '12594352');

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
  `DATE_SAISIE` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `RETARD`
--

INSERT INTO `RETARD` (`ID`, `ID_ETUDIANT`, `ID_SEANCE`, `MOTIF`, `SAISIE_PAR`, `DATE_SAISIE`) VALUES
(1, 1, 10, 'Retard transport', 'enseignant', '2025-09-16'),
(2, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16'),
(3, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17'),
(4, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18'),
(5, 1, 1, 'Transport', 'ENSEIGNANT', '2025-09-16'),
(6, 2, 2, 'Retard exceptionnel', 'ENSEIGNANT', '2025-09-17'),
(7, 3, 4, 'Problème personnel', 'SECRETAIRE', '2025-09-18'),
(8, 5, 6, 'Transport', 'ENSEIGNANT', '2025-09-19'),
(9, 7, 8, 'Alternance', 'ENSEIGNANT', '2025-09-20'),
(10, 9, 10, 'Transport', 'SECRETAIRE', '2025-09-21'),
(11, 11, 12, 'Alternance', 'ENSEIGNANT', '2025-09-22'),
(12, 14, 14, 'Problème personnel', 'ENSEIGNANT', '2025-09-23'),
(13, 16, 15, 'Transport', 'SECRETAIRE', '2025-09-24'),
(14, 18, 18, 'Alternance', 'ENSEIGNANT', '2025-09-25'),
(15, 1, 10, 'Retard transport', 'enseignant', '2025-09-16'),
(16, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16'),
(17, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17'),
(18, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18'),
(19, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12'),
(20, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12'),
(21, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(22, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12'),
(23, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(24, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12'),
(25, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(26, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(27, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12'),
(28, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(29, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13'),
(30, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(31, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(32, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13'),
(33, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(34, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13'),
(35, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(36, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(37, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13'),
(38, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(39, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13'),
(40, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(41, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(42, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13'),
(43, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(44, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13'),
(45, 1, 10, 'Retard transport', 'enseignant', '2025-09-16'),
(46, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16'),
(47, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17'),
(48, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18'),
(49, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12'),
(50, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12'),
(51, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(52, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12'),
(53, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(54, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12'),
(55, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(56, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(57, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12'),
(58, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(59, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13'),
(60, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(61, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(62, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13'),
(63, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(64, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13'),
(65, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(66, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(67, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13'),
(68, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(69, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13'),
(70, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(71, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(72, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13'),
(73, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(74, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13'),
(75, 1, 10, 'Retard transport', 'enseignant', '2025-09-16'),
(76, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16'),
(77, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17'),
(78, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18'),
(79, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12'),
(80, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12'),
(81, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(82, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12'),
(83, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(84, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12'),
(85, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(86, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(87, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12'),
(88, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(89, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13'),
(90, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(91, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(92, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13'),
(93, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(94, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13'),
(95, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(96, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(97, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13'),
(98, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(99, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13'),
(100, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(101, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(102, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13'),
(103, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(104, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13');

-- --------------------------------------------------------

--
-- Structure de la table `SEANCE`
--

CREATE TABLE `SEANCE` (
  `ID` int(11) NOT NULL,
  `ID_COURS` int(11) DEFAULT NULL,
  `ID_GROUPE` int(11) DEFAULT NULL,
  `ID_ENSEIGNANT` int(11) DEFAULT NULL,
  `DATE_SEANCE` timestamp NULL DEFAULT NULL,
  `HEURE_DEBUT` time DEFAULT NULL,
  `HEURE_FIN` time DEFAULT NULL,
  `EST_EVALUATION` smallint(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `SEANCE`
--

INSERT INTO `SEANCE` (`ID`, `ID_COURS`, `ID_GROUPE`, `ID_ENSEIGNANT`, `DATE_SEANCE`, `HEURE_DEBUT`, `HEURE_FIN`, `EST_EVALUATION`) VALUES
(23, 25, 1, 17, '2026-01-31 23:00:00', '08:00:00', '10:00:00', 0),
(24, 25, 2, 17, '2026-01-31 23:00:00', '10:00:00', '12:00:00', 0),
(25, 26, 1, 17, '2026-01-31 23:00:00', '13:00:00', '15:00:00', 0),
(26, 26, 2, 17, '2026-01-31 23:00:00', '15:00:00', '17:00:00', 0),
(27, 27, 1, 17, '2026-02-01 23:00:00', '08:00:00', '10:00:00', 1),
(28, 27, 2, 17, '2026-02-01 23:00:00', '10:00:00', '12:00:00', 1),
(29, 25, 1, 17, '2026-02-07 23:00:00', '08:00:00', '10:00:00', 0),
(30, 25, 2, 17, '2026-02-07 23:00:00', '10:00:00', '12:00:00', 0),
(31, 26, 1, 17, '2026-02-07 23:00:00', '13:00:00', '15:00:00', 0),
(32, 26, 2, 17, '2026-02-07 23:00:00', '15:00:00', '17:00:00', 0),
(33, 27, 1, 17, '2026-02-08 23:00:00', '08:00:00', '10:00:00', 0),
(34, 27, 2, 17, '2026-02-08 23:00:00', '10:00:00', '12:00:00', 0),
(47, 25, 1, 17, '2026-01-31 23:00:00', '08:00:00', '10:00:00', 0),
(48, 25, 2, 17, '2026-01-31 23:00:00', '10:00:00', '12:00:00', 0),
(49, 26, 1, 17, '2026-01-31 23:00:00', '13:00:00', '15:00:00', 0),
(50, 26, 2, 17, '2026-01-31 23:00:00', '15:00:00', '17:00:00', 0),
(51, 27, 1, 17, '2026-02-01 23:00:00', '08:00:00', '10:00:00', 1),
(52, 27, 2, 17, '2026-02-01 23:00:00', '10:00:00', '12:00:00', 1),
(53, 25, 1, 17, '2026-02-07 23:00:00', '08:00:00', '10:00:00', 0),
(54, 25, 2, 17, '2026-02-07 23:00:00', '10:00:00', '12:00:00', 0),
(55, 26, 1, 17, '2026-02-07 23:00:00', '13:00:00', '15:00:00', 0),
(56, 26, 2, 17, '2026-02-07 23:00:00', '15:00:00', '17:00:00', 0),
(57, 27, 1, 17, '2026-02-08 23:00:00', '08:00:00', '10:00:00', 0),
(58, 27, 2, 17, '2026-02-08 23:00:00', '10:00:00', '12:00:00', 0),
(71, 25, 32, 17, '2026-01-31 23:00:00', '08:00:00', '10:00:00', 0),
(72, 25, 33, 17, '2026-01-31 23:00:00', '10:00:00', '12:00:00', 0),
(73, 26, 32, 17, '2026-01-31 23:00:00', '13:00:00', '15:00:00', 0),
(74, 26, 33, 17, '2026-01-31 23:00:00', '15:00:00', '17:00:00', 0),
(75, 27, 32, 17, '2026-02-01 23:00:00', '08:00:00', '10:00:00', 1),
(76, 27, 33, 17, '2026-02-01 23:00:00', '10:00:00', '12:00:00', 1),
(77, 25, 32, 17, '2026-02-07 23:00:00', '08:00:00', '10:00:00', 0),
(78, 25, 33, 17, '2026-02-07 23:00:00', '10:00:00', '12:00:00', 0),
(79, 26, 32, 17, '2026-02-07 23:00:00', '13:00:00', '15:00:00', 0),
(80, 26, 33, 17, '2026-02-07 23:00:00', '15:00:00', '17:00:00', 0),
(81, 27, 32, 17, '2026-02-08 23:00:00', '08:00:00', '10:00:00', 0),
(82, 27, 33, 17, '2026-02-08 23:00:00', '10:00:00', '12:00:00', 0),
(83, 29, 34, 18, '2026-01-31 23:00:00', '08:00:00', '10:00:00', 0),
(84, 29, 35, 18, '2026-01-31 23:00:00', '10:00:00', '12:00:00', 0),
(85, 30, 34, 18, '2026-01-31 23:00:00', '13:00:00', '15:00:00', 0),
(86, 30, 35, 18, '2026-01-31 23:00:00', '15:00:00', '17:00:00', 0),
(87, 31, 34, 18, '2026-02-01 23:00:00', '08:00:00', '10:00:00', 1),
(88, 31, 35, 18, '2026-02-01 23:00:00', '10:00:00', '12:00:00', 1),
(89, 29, 34, 18, '2026-02-07 23:00:00', '08:00:00', '10:00:00', 0),
(90, 29, 35, 18, '2026-02-07 23:00:00', '10:00:00', '12:00:00', 0),
(91, 30, 34, 18, '2026-02-07 23:00:00', '13:00:00', '15:00:00', 0),
(92, 30, 35, 18, '2026-02-07 23:00:00', '15:00:00', '17:00:00', 0),
(93, 31, 34, 18, '2026-02-08 23:00:00', '08:00:00', '10:00:00', 0),
(94, 31, 35, 18, '2026-02-08 23:00:00', '10:00:00', '12:00:00', 0),
(95, 29, 36, 18, '2026-01-31 23:00:00', '08:00:00', '10:00:00', 0),
(96, 29, 37, 18, '2026-01-31 23:00:00', '10:00:00', '12:00:00', 0),
(97, 30, 36, 18, '2026-01-31 23:00:00', '13:00:00', '15:00:00', 0),
(98, 30, 37, 18, '2026-01-31 23:00:00', '15:00:00', '17:00:00', 0),
(99, 31, 36, 18, '2026-02-01 23:00:00', '08:00:00', '10:00:00', 1),
(100, 31, 37, 18, '2026-02-01 23:00:00', '10:00:00', '12:00:00', 1),
(101, 29, 36, 18, '2026-02-07 23:00:00', '08:00:00', '10:00:00', 0),
(102, 29, 37, 18, '2026-02-07 23:00:00', '10:00:00', '12:00:00', 0),
(103, 30, 36, 18, '2026-02-07 23:00:00', '13:00:00', '15:00:00', 0),
(104, 30, 37, 18, '2026-02-07 23:00:00', '15:00:00', '17:00:00', 0),
(105, 31, 36, 18, '2026-02-08 23:00:00', '08:00:00', '10:00:00', 0),
(106, 31, 37, 18, '2026-02-08 23:00:00', '10:00:00', '12:00:00', 0),
(107, 30, 38, 18, '2026-01-31 23:00:00', '08:00:00', '10:00:00', 0),
(108, 30, 39, 18, '2026-01-31 23:00:00', '10:00:00', '12:00:00', 0),
(109, 31, 38, 18, '2026-01-31 23:00:00', '13:00:00', '15:00:00', 0),
(110, 31, 39, 18, '2026-01-31 23:00:00', '15:00:00', '17:00:00', 0),
(111, 31, 40, 18, '2026-02-01 23:00:00', '08:00:00', '10:00:00', 1),
(112, 31, 41, 18, '2026-02-01 23:00:00', '10:00:00', '12:00:00', 1);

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
(3, '12594351');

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
(12502231, 'Donald', 'Trump', '$2b$10$pYlhWMImiTRlXHvCr7gp6eHJYfoAeoK1b8OgLG.CUNUrl6JnsXcd.', '+33 612458745', 'donald.trump@etu.univ-lyon1.fr', 'ADMINISTRATEUR'),
(12537184, 'Killian', 'Duboucher', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '+33655498654', 'killianduboucher@etu.univ-lyon1.fr', 'ETUDIANT'),
(12594348, 'Jean', 'Dujardin', '$2b$10$EAJ926tEPp0E3RVef8nLz.jTPB78Lb80a/YiZuNDHFxsB78hpkxnG', '+33 651148422', 'jeandujardin@gmail.com', 'RESPONSABLE'),
(12594349, 'Amelie', 'Girard', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '0617070707', 'amelie.girard@etu.univ.fr', 'ENSEIGNANT'),
(12594350, 'Thibault', 'Dupuis', 'password123', '0618080808', 'thibault.dupuis@etu.univ.fr', 'ENSEIGNANT'),
(12594351, 'Sophie', 'Laurent', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '0619090909', 'sophie.laurent@etu.univ.fr', 'SECRETAIRE'),
(12594352, 'Mathieu', 'Morel', 'password123', '0620101010', 'mathieu.morel@etu.univ.fr', 'RESPONSABLE'),
(12607837, 'Michel', 'Pont', '$2b$10$kWjT6SSCM9TFLNUvvRNX7uGTTTbdduxzAh3o6YZkfVPBUGRQrqLeG', '+33 712547896', 'michel.pont@etu.univ-lyon1.fr', 'ETUDIANT'),
(12639411, 'Paul', 'Dupont', '$2b$10$ZEKqKAwsF/8/sr/GekjoXuvYV3wvz2DROUvSUs1xGW7OMhjm7Pe5q', '+33 06544822', 'pauldupont@gmail.com', 'ETUDIANT'),
(124598389, 'Marc', 'four', 'test', '+33 0654548', 'marc@etu.univ-lyon1.fr', 'ETUDIANT'),
(124598390, 'Marie', 'Dupont', 'password123', '0612345678', 'marie.dupont@univ.fr', 'ENSEIGNANT'),
(124598391, 'Jean', 'Martin', 'password123', '0623456789', 'jean.martin@univ.fr', 'ENSEIGNANT'),
(124598392, 'Sophie', 'Bernard', 'password123', '0634567890', 'sophie.bernard@univ.fr', 'SECRETAIRE'),
(124598393, 'Pierre', 'Dubois', 'password123', '0645678901', 'pierre.dubois@univ.fr', 'RESPONSABLE'),
(124598394, 'Lucas', 'Petit', 'password123', '0656789012', 'lucas.petit@etu.univ.fr', 'ETUDIANT'),
(124598395, 'Emma', 'Roux', 'password123', '0667890123', 'emma.roux@etu.univ.fr', 'ETUDIANT'),
(124598396, 'Hugo', 'Moreau', 'password123', '0678901234', 'hugo.moreau@etu.univ.fr', 'ETUDIANT'),
(124598397, 'Léa', 'Simon', 'password123', '0689012345', 'lea.simon@etu.univ.fr', 'ETUDIANT'),
(124598398, 'Thomas', 'Laurent', 'password123', '0690123456', 'thomas.laurent@etu.univ.fr', 'ETUDIANT'),
(124598399, 'Chloé', 'Lefebvre', 'password123', '0601234567', 'chloe.lefebvre@etu.univ.fr', 'ETUDIANT'),
(124598400, 'Antoine', 'Lefevre', 'password123', '0610000000', 'antoine.lefevre@etu.univ.fr', 'ETUDIANT'),
(124598401, 'Camille', 'Morel', 'password123', '0611111111', 'camille.morel@etu.univ.fr', 'ETUDIANT'),
(124598402, 'Maxime', 'Petit', 'password123', '0612222222', 'maxime.petit@etu.univ.fr', 'ETUDIANT'),
(124598403, 'Clara', 'Dupuis', 'password123', '0613333333', 'clara.dupuis@etu.univ.fr', 'ETUDIANT'),
(124598404, 'Julien', 'Martin', 'password123', '0614444444', 'julien.martin@etu.univ.fr', 'ETUDIANT'),
(124598405, 'Alice', 'Laurent', 'password123', '0615555555', 'alice.laurent@etu.univ.fr', 'ETUDIANT'),
(124598406, 'Nicolas', 'Simon', 'password123', '0616666666', 'nicolas.simon@etu.univ.fr', 'ETUDIANT'),
(124598407, 'Laura', 'Roux', 'password123', '0617777777', 'laura.roux@etu.univ.fr', 'ETUDIANT'),
(124598408, 'Damien', 'Dubois', 'password123', '0618888888', 'damien.dubois@etu.univ.fr', 'ETUDIANT'),
(124598409, 'Pauline', 'Bernard', 'password123', '0619999999', 'pauline.bernard@etu.univ.fr', 'ETUDIANT'),
(124598410, 'Claire', 'Durand', 'password123', '0621111111', 'claire.durand@univ.fr', 'ENSEIGNANT'),
(124598411, 'Thomas', 'Leroy', 'password123', '0622222222', 'thomas.leroy@univ.fr', 'ENSEIGNANT'),
(124598412, 'Marie', 'Dupont', 'password123', '0612345678', 'marie.dupont@univ.fr', 'ENSEIGNANT'),
(124598413, 'Jean', 'Martin', 'password123', '0623456789', 'jean.martin@univ.fr', 'ENSEIGNANT'),
(124598414, 'Sophie', 'Bernard', 'password123', '0634567890', 'sophie.bernard@univ.fr', 'SECRETAIRE'),
(124598415, 'Pierre', 'Dubois', 'password123', '0645678901', 'pierre.dubois@univ.fr', 'RESPONSABLE'),
(124598416, 'Lucas', 'Petit', 'password123', '0656789012', 'lucas.petit@etu.univ.fr', 'ETUDIANT'),
(124598417, 'Emma', 'Roux', 'password123', '0667890123', 'emma.roux@etu.univ.fr', 'ETUDIANT'),
(124598418, 'Hugo', 'Moreau', 'password123', '0678901234', 'hugo.moreau@etu.univ.fr', 'ETUDIANT'),
(124598419, 'Léa', 'Simon', 'password123', '0689012345', 'lea.simon@etu.univ.fr', 'ETUDIANT'),
(124598420, 'Thomas', 'Laurent', 'password123', '0690123456', 'thomas.laurent@etu.univ.fr', 'ETUDIANT'),
(124598421, 'Chloé', 'Lefebvre', 'password123', '0601234567', 'chloe.lefebvre@etu.univ.fr', 'ETUDIANT'),
(124598422, 'Elodie', 'Faure', 'password123', '0611010101', 'elodie.faure@etu.univ.fr', 'ETUDIANT'),
(124598423, 'Benjamin', 'Carre', 'password123', '0612020202', 'benjamin.carre@etu.univ.fr', 'ETUDIANT'),
(124598424, 'Marine', 'Blanc', 'password123', '0613030303', 'marine.blanc@etu.univ.fr', 'ETUDIANT'),
(124598425, 'Julien', 'Renaud', 'password123', '0614040404', 'julien.renaud@etu.univ.fr', 'ETUDIANT'),
(124598426, 'Cecile', 'Noel', 'password123', '0615050505', 'cecile.noel@etu.univ.fr', 'ETUDIANT'),
(124598427, 'Marc', 'Lemoine', 'password123', '0616060606', 'marc.lemoine@etu.univ.fr', 'ETUDIANT');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `ABSENCE`
--
ALTER TABLE `ABSENCE`
  ADD PRIMARY KEY (`ID`),
  ADD KEY `IDX_ABSENCE_ETUDIANT` (`ID_ETUDIANT`),
  ADD KEY `IDX_ABSENCE_SEANCE` (`ID_SEANCE`);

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
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=164;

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
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT pour la table `ETUDIANT`
--
ALTER TABLE `ETUDIANT`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90;

--
-- AUTO_INCREMENT pour la table `FORMATION`
--
ALTER TABLE `FORMATION`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT pour la table `GROUPE`
--
ALTER TABLE `GROUPE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT pour la table `JUSTIFICATIF`
--
ALTER TABLE `JUSTIFICATIF`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `NOTIFICATION`
--
ALTER TABLE `NOTIFICATION`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `PARAMETRES`
--
ALTER TABLE `PARAMETRES`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `RETARD`
--
ALTER TABLE `RETARD`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=105;

--
-- AUTO_INCREMENT pour la table `SEANCE`
--
ALTER TABLE `SEANCE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=113;

--
-- AUTO_INCREMENT pour la table `SECRETAIRE`
--
ALTER TABLE `SECRETAIRE`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `UTILISATEUR`
--
ALTER TABLE `UTILISATEUR`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=124598428;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `ABSENCE`
--
ALTER TABLE `ABSENCE`
  ADD CONSTRAINT `FK_ABSENCE_ETUDIANT` FOREIGN KEY (`ID_ETUDIANT`) REFERENCES `ETUDIANT` (`ID`),
  ADD CONSTRAINT `FK_ABSENCE_SEANCE` FOREIGN KEY (`ID_SEANCE`) REFERENCES `SEANCE` (`ID`);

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
