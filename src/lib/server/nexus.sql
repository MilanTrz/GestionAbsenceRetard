-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : mar. 13 jan. 2026 à 07:11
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

--
-- Déchargement des données de la table `ABSENCE`
--

INSERT IGNORE INTO `ABSENCE` (`ID`, `ID_ETUDIANT`, `ID_SEANCE`, `TYPE_ABSENCE`, `DATE_SAISIE`, `SAISIE_PAR`, `MOTIF`, `IMPACT_EVALUATION`) VALUES
(123, 62, 23, 'Non justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Retard', 1),
(124, 63, 24, 'Justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Maladie', 0),
(125, 64, 25, 'Non justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Retard', 1),
(126, 65, 26, 'Justifiée', '2026-01-12 22:17:08', 'Pierre Dubois', 'Rendez-vous', 0),
(127, 62, 23, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(128, 63, 23, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(129, 64, 23, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(130, 65, 24, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Réveil tardif', 0),
(131, 66, 24, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 1),
(132, 67, 25, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Rendez-vous médical', 0),
(133, 68, 26, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(134, 69, 27, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(135, 70, 28, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(136, 71, 27, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 1),
(137, 72, 29, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 0),
(138, 73, 30, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Retard bus', 0),
(139, 74, 31, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(140, 75, 32, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(141, 76, 33, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(142, 77, 34, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 0),
(143, 78, 47, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Maladie', 1),
(144, 79, 48, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Retard métro', 0),
(145, 80, 49, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Non justifiée', 1),
(146, 81, 50, 'Absence', '2026-01-12 22:18:56', 'Pierre Dubois', 'Personnel', 0),
(147, 62, 71, 'Retard', '2026-01-12 22:18:56', 'Pierre Dubois', 'Transport', 0),
(148, 82, 107, 'Absence', '2026-01-13 08:30:00', 'Jean Dujardin', 'Maladie', 1),
(149, 83, 108, 'Justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Raison médicale', 0),
(150, 84, 109, 'Non justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Absence injustifiée', 1),
(151, 85, 110, 'Retard', '2026-01-13 08:30:00', 'Jean Dujardin', 'Transport en retard', 0),
(152, 86, 111, 'Absence', '2026-01-13 08:30:00', 'Jean Dujardin', 'Personnel', 1),
(153, 87, 112, 'Justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Rendez-vous', 0),
(154, 88, 107, 'Non justifiée', '2026-01-13 08:30:00', 'Jean Dujardin', 'Sans motif', 1),
(155, 89, 108, 'Absence', '2026-01-13 08:30:00', 'Jean Dujardin', 'Maladie', 1),
(156, 74, 109, 'Retard', '2026-01-13 09:00:00', 'Jean Dujardin', 'Réveil tardif', 0),
(157, 75, 110, 'Justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Raison familiale', 0),
(158, 76, 111, 'Absence', '2026-01-13 09:00:00', 'Jean Dujardin', 'Maladie', 1),
(159, 77, 112, 'Retard', '2026-01-13 09:00:00', 'Jean Dujardin', 'Problème de transport', 0),
(160, 78, 107, 'Non justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Absence sans justification', 1),
(161, 79, 108, 'Justifiée', '2026-01-13 09:00:00', 'Jean Dujardin', 'Raison médicale', 0),
(162, 80, 109, 'Absence', '2026-01-13 09:30:00', 'Jean Dujardin', 'Maladie', 1),
(163, 81, 110, 'Retard', '2026-01-13 09:30:00', 'Jean Dujardin', 'Bus en retard', 0);

--
-- Déchargement des données de la table `ANNEE_FORMATION`
--

INSERT IGNORE INTO `ANNEE_FORMATION` (`ID`, `ID_FORMATION`, `NUMERO_ANNEE`, `NOM`, `ANNEE_UNIVERSITAIRE`, `ID_RESPONSABLE_ANNEE`) VALUES
(1, 1, 1, 'L1 Informatique', '2025', 1),
(2, 1, 2, 'L2 Informatique', '2025', 1),
(3, 1, 3, 'L3 Informatique', '2025', 1),
(4, 2, 1, 'M1 Informatique', '2025', 3),
(5, 2, 2, 'M2 Informatique', '2025', 3);

-- --------------------------------------------------------

--
-- Déchargement des données de la table `CONTACT_URGENCE`
--
-- (Aucune donnée)

-- --------------------------------------------------------

--
-- Déchargement des données de la table `COURS`
--

INSERT IGNORE INTO `COURS` (`ID`, `ID_ENSEIGNANT`, `CODE_COURS`, `INTITULE`) VALUES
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
-- Déchargement des données de la table `ENSEIGNANT`
--

INSERT IGNORE INTO `ENSEIGNANT` (`ID`, `ID_UTILISATEUR`, `DOMAINE`) VALUES
(17, '124598390', 'Algorithmique'),
(18, '124598391', 'Bases_de_donnees'),
(19, '124598410', 'Developpement_Web'),
(20, '124598411', 'Programmation'),
(21, '124598412', 'Reseaux'),
(22, '124598413', 'Systemes');

-- --------------------------------------------------------

--
-- Déchargement des données de la table `ETUDIANT`
--

INSERT IGNORE INTO `ETUDIANT` (`ID`, `ID_UTILISATEUR`, `ID_GROUPE`, `EN_ALTERNANCE`) VALUES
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
-- Déchargement des données de la table `FORMATION`
--

INSERT IGNORE INTO `FORMATION` (`ID`, `NOM`, `CODE`, `ACTIVE`) VALUES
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
-- --------------------------------------------------------

--
-- Déchargement des données de la table `GROUPE`
--

INSERT IGNORE INTO `GROUPE` (`ID`, `ID_ANNEE_FORMATION`, `NUMERO_ANNEE`, `NOM`, `ANNEE_UNIVERSITAIRE`) VALUES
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
-- Déchargement des données de la table `JUSTIFICATIF`
--
-- (Aucune donnée)

-- --------------------------------------------------------

--
-- Déchargement des données de la table `PARAMETRES`
--

INSERT IGNORE INTO `PARAMETRES` (`SEUILALERTE`, `DELAISJUSTIFICATION`, `SEUILDERETARD`) VALUES
(4, 5, '15%');

-- --------------------------------------------------------

--
-- Déchargement des données de la table `RESPONSABLE_ANNEE`
--

INSERT IGNORE INTO `RESPONSABLE_ANNEE` (`ID`, `ID_UTILISATEUR`) VALUES
('1', '124598393'),
('2', '124598393'),
('3', '12594348'),
('4', '12594348'),
('5', '12594348'),
('6', '12594348'),
('7', '12594352');

-- --------------------------------------------------------

--
-- --------------------------------------------------------

--
-- Déchargement des données de la table `RETARD`
--

INSERT IGNORE INTO `RETARD` (`ID`, `ID_ETUDIANT`, `ID_SEANCE`, `MOTIF`, `SAISIE_PAR`, `DATE_SAISIE`) VALUES
(1, 1, 10, 'Retard transport', 'enseignant', '2025-09-16'),
(2, 2, 10, 'Problème de badge', 'enseignant', '2025-09-16'),
(3, 3, 11, 'Salle introuvable', 'enseignant', '2025-09-17'),
(4, 1, 12, 'Retard exceptionnel', 'secretaire', '2025-09-18'),
(5, 62, 23, 'Transport', 'Pierre Dubois', '2026-01-12'),
(6, 63, 24, 'Retard exceptionnel', 'Pierre Dubois', '2026-01-12'),
(7, 64, 25, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(8, 65, 26, 'Transport', 'Pierre Dubois', '2026-01-12'),
(9, 66, 27, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(10, 67, 28, 'Transport', 'Pierre Dubois', '2026-01-12'),
(11, 68, 29, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(12, 69, 30, 'Problème personnel', 'Pierre Dubois', '2026-01-12'),
(13, 70, 31, 'Transport', 'Pierre Dubois', '2026-01-12'),
(14, 71, 32, 'Alternance', 'Pierre Dubois', '2026-01-12'),
(15, 82, 109, 'Transport', 'Jean Dujardin', '2026-01-13'),
(16, 83, 110, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(17, 84, 111, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(18, 85, 112, 'Transport', 'Jean Dujardin', '2026-01-13'),
(19, 86, 107, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(20, 87, 108, 'Transport', 'Jean Dujardin', '2026-01-13'),
(21, 88, 109, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(22, 89, 110, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(23, 74, 111, 'Transport', 'Jean Dujardin', '2026-01-13'),
(24, 75, 112, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(25, 76, 107, 'Transport', 'Jean Dujardin', '2026-01-13'),
(26, 77, 108, 'Retard exceptionnel', 'Jean Dujardin', '2026-01-13'),
(27, 78, 109, 'Problème personnel', 'Jean Dujardin', '2026-01-13'),
(28, 79, 110, 'Transport', 'Jean Dujardin', '2026-01-13'),
(29, 80, 111, 'Alternance', 'Jean Dujardin', '2026-01-13'),
(30, 81, 112, 'Transport', 'Jean Dujardin', '2026-01-13');

-- --------------------------------------------------------

--
-- --------------------------------------------------------

--
-- Déchargement des données de la table `SEANCE`
--

INSERT IGNORE INTO `SEANCE` (`ID`, `ID_COURS`, `ID_GROUPE`, `ID_ENSEIGNANT`, `DATE_SEANCE`, `HEURE_DEBUT`, `HEURE_FIN`, `EST_EVALUATION`) VALUES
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
-- --------------------------------------------------------

--
-- Déchargement des données de la table `SECRETAIRE`
--

INSERT IGNORE INTO `SECRETAIRE` (`ID`, `ID_UTILISATEUR`) VALUES
(2, '124598392'),
(3, '12594351');

-- --------------------------------------------------------

--
-- Structure de la table `UTILISATEUR`
--

--
-- Déchargement des données de la table `UTILISATEUR`
--

INSERT IGNORE INTO `UTILISATEUR` (`ID`, `PRENOM`, `NOM`, `MOT_DE_PASSE`, `TELEPHONE`, `EMAIL_UNIVERSITAIRE`, `ROLES`) VALUES
('124598389', 'Marc', 'Four', 'test', '+33 0654548', 'marc@etu.univ-lyon1.fr', 'ETUDIANT'),
('124598390', 'Marie', 'Dupont', 'password123', '0612345678', 'marie.dupont@univ.fr', 'ENSEIGNANT'),
('124598391', 'Jean', 'Martin', 'password123', '0623456789', 'jean.martin@univ.fr', 'ENSEIGNANT'),
('124598392', 'Sophie', 'Bernard', 'password123', '0634567890', 'sophie.bernard@univ.fr', 'SECRETAIRE'),
('124598393', 'Pierre', 'Dubois', 'password123', '0645678901', 'pierre.dubois@univ.fr', 'RESPONSABLE'),
('124598394', 'Lucas', 'Petit', 'password123', '0656789012', 'lucas.petit@etu.univ.fr', 'ETUDIANT'),
('124598395', 'Emma', 'Roux', 'password123', '0667890123', 'emma.roux@etu.univ.fr', 'ETUDIANT'),
('124598396', 'Hugo', 'Moreau', 'password123', '0678901234', 'hugo.moreau@etu.univ.fr', 'ETUDIANT'),
('124598397', 'Léa', 'Simon', 'password123', '0689012345', 'lea.simon@etu.univ.fr', 'ETUDIANT'),
('124598398', 'Thomas', 'Laurent', 'password123', '0690123456', 'thomas.laurent@etu.univ.fr', 'ETUDIANT'),
('124598399', 'Chloé', 'Lefebvre', 'password123', '0601234567', 'chloe.lefebvre@etu.univ.fr', 'ETUDIANT'),
('124598400', 'Antoine', 'Lefevre', 'password123', '0610000000', 'antoine.lefevre@etu.univ.fr', 'ETUDIANT'),
('124598401', 'Camille', 'Morel', 'password123', '0611111111', 'camille.morel@etu.univ.fr', 'ETUDIANT'),
('124598402', 'Maxime', 'Petit', 'password123', '0612222222', 'maxime.petit@etu.univ.fr', 'ETUDIANT'),
('124598403', 'Clara', 'Dupuis', 'password123', '0613333333', 'clara.dupuis@etu.univ.fr', 'ETUDIANT'),
('124598404', 'Julien', 'Martin', 'password123', '0614444444', 'julien.martin@etu.univ.fr', 'ETUDIANT'),
('124598405', 'Alice', 'Laurent', 'password123', '0615555555', 'alice.laurent@etu.univ.fr', 'ETUDIANT'),
('124598406', 'Nicolas', 'Simon', 'password123', '0616666666', 'nicolas.simon@etu.univ.fr', 'ETUDIANT'),
('124598407', 'Laura', 'Roux', 'password123', '0617777777', 'laura.roux@etu.univ.fr', 'ETUDIANT'),
('124598408', 'Damien', 'Dubois', 'password123', '0618888888', 'damien.dubois@etu.univ.fr', 'ETUDIANT'),
('124598409', 'Pauline', 'Bernard', 'password123', '0619999999', 'pauline.bernard@etu.univ.fr', 'ETUDIANT'),
('124598410', 'Claire', 'Durand', 'password123', '0621111111', 'claire.durand@univ.fr', 'ENSEIGNANT'),
('124598411', 'Thomas', 'Leroy', 'password123', '0622222222', 'thomas.leroy@univ.fr', 'ENSEIGNANT'),
('124598412', 'Marie', 'Dupont', 'password123', '0612345678', 'marie.dupont@univ.fr', 'ENSEIGNANT'),
('124598413', 'Jean', 'Martin', 'password123', '0623456789', 'jean.martin@univ.fr', 'ENSEIGNANT'),
('124598414', 'Sophie', 'Bernard', 'password123', '0634567890', 'sophie.bernard@univ.fr', 'SECRETAIRE'),
('124598415', 'Pierre', 'Dubois', 'password123', '0645678901', 'pierre.dubois@univ.fr', 'RESPONSABLE'),
('124598416', 'Lucas', 'Petit', 'password123', '0656789012', 'lucas.petit@etu.univ.fr', 'ETUDIANT'),
('124598417', 'Emma', 'Roux', 'password123', '0667890123', 'emma.roux@etu.univ.fr', 'ETUDIANT'),
('124598418', 'Hugo', 'Moreau', 'password123', '0678901234', 'hugo.moreau@etu.univ.fr', 'ETUDIANT'),
('124598419', 'Léa', 'Simon', 'password123', '0689012345', 'lea.simon@etu.univ.fr', 'ETUDIANT'),
('124598420', 'Thomas', 'Laurent', 'password123', '0690123456', 'thomas.laurent@etu.univ.fr', 'ETUDIANT'),
('124598421', 'Chloé', 'Lefebvre', 'password123', '0601234567', 'chloe.lefebvre@etu.univ.fr', 'ETUDIANT'),
('12502231', 'Donald', 'Trump', '$2b$10$pYlhWMImiTRlXHvCr7gp6eHJYfoAeoK1b8OgLG.CUNUrl6JnsXcd.', '+33 612458745', 'donald.trump@etu.univ-lyon1.fr', 'ADMINISTRATEUR'),
('12537184', 'Killian', 'Duboucher', '$2b$10$FN9XGcHXDmORiiFRy.mkIubdUJ7XXGe.2JC4bbxhdvw6kocAqTdWC', '+33655498654', 'killianduboucher@etu.univ-lyon1.fr', 'ETUDIANT'),
('12594348', 'Jean', 'Dujardin', '$2b$10$EAJ926tEPp0E3RVef8nLz.jTPB78Lb80a/YiZuNDHFxsB78hpkxnG', '+33 651148422', 'jeandujardin@gmail.com', 'RESPONSABLE'),
('124598422', 'Elodie', 'Faure', 'password123', '0611010101', 'elodie.faure@etu.univ.fr', 'ETUDIANT'),
('124598423', 'Benjamin', 'Carre', 'password123', '0612020202', 'benjamin.carre@etu.univ.fr', 'ETUDIANT'),
('124598424', 'Marine', 'Blanc', 'password123', '0613030303', 'marine.blanc@etu.univ.fr', 'ETUDIANT'),
('124598425', 'Julien', 'Renaud', 'password123', '0614040404', 'julien.renaud@etu.univ.fr', 'ETUDIANT'),
('124598426', 'Cecile', 'Noel', 'password123', '0615050505', 'cecile.noel@etu.univ.fr', 'ETUDIANT'),
('124598427', 'Marc', 'Lemoine', 'password123', '0616060606', 'marc.lemoine@etu.univ.fr', 'ETUDIANT'),
('12594349', 'Amelie', 'Girard', 'password123', '0617070707', 'amelie.girard@etu.univ.fr', 'ENSEIGNANT'),
('12594350', 'Thibault', 'Dupuis', 'password123', '0618080808', 'thibault.dupuis@etu.univ.fr', 'ENSEIGNANT'),
('12594351', 'Sophie', 'Laurent', 'password123', '0619090909', 'sophie.laurent@etu.univ.fr', 'SECRETAIRE'),
('12594352', 'Mathieu', 'Morel', 'password123', '0620101010', 'mathieu.morel@etu.univ.fr', 'RESPONSABLE'),
('124598428', 'Alexandre', 'Garnier', 'password123', '0621010101', 'alexandre.garnier@etu.univ.fr', 'ETUDIANT'),
('124598429', 'Bertrand', 'Henry', 'password123', '0622020202', 'bertrand.henry@etu.univ.fr', 'ETUDIANT'),
('124598430', 'Catherine', 'Leclerc', 'password123', '0623030303', 'catherine.leclerc@etu.univ.fr', 'ETUDIANT'),
('124598431', 'Denis', 'Marchand', 'password123', '0624040404', 'denis.marchand@etu.univ.fr', 'ETUDIANT'),
('124598432', 'Elise', 'Michaud', 'password123', '0625050505', 'elise.michaud@etu.univ.fr', 'ETUDIANT'),
('124598433', 'Francine', 'Noel', 'password123', '0626060606', 'francine.noel@etu.univ.fr', 'ETUDIANT'),
('124598434', 'Georges', 'Poulain', 'password123', '0627070707', 'georges.poulain@etu.univ.fr', 'ETUDIANT'),
('124598435', 'Helene', 'Rousseau', 'password123', '0628080808', 'helene.rousseau@etu.univ.fr', 'ETUDIANT'),
('124598436', 'Isabelle', 'Sabot', 'password123', '0629090909', 'isabelle.sabot@etu.univ.fr', 'ETUDIANT'),
('124598437', 'Jacqueline', 'Thibaud', 'password123', '0630101010', 'jacqueline.thibaud@etu.univ.fr', 'ETUDIANT'),
('124598438', 'Kevin', 'Valentin', 'password123', '0631111111', 'kevin.valentin@etu.univ.fr', 'ETUDIANT'),
('124598439', 'Laure', 'Wagner', 'password123', '0632121212', 'laure.wagner@etu.univ.fr', 'ETUDIANT'),
('124598440', 'Michael', 'Xavier', 'password123', '0633131313', 'michael.xavier@etu.univ.fr', 'ETUDIANT'),
('124598441', 'Nathalie', 'Yates', 'password123', '0634141414', 'nathalie.yates@etu.univ.fr', 'ETUDIANT'),
('124598442', 'Olivier', 'Zimmer', 'password123', '0635151515', 'olivier.zimmer@etu.univ.fr', 'ETUDIANT');
