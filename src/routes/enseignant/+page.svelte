<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="PageEnseignant.css">
    <title>Gestion des Absences</title>
</head>
<body>
    <div class="sidebar">
        <div class="logo">
            <div class="logo-icon">📅</div>
            <span>Gestion des Absences</span>
        </div>
        <div class="menu-item">
            <div class="menu-item-icon">📊</div>
            <span>Tableau de bord</span>
        </div>
        <div class="menu-item">
            <div class="menu-item-icon">📋</div>
            <span>Mes absences</span>
        </div>
        <div class="menu-item">
            <div class="menu-item-icon">📝</div>
            <span>Justificatifs</span>
        </div>
        <div class="menu-item">
            <div class="menu-item-icon">🔔</div>
            <span>Déclarer absence/retard</span>
        </div>
        <div class="menu-item active">
            <div class="menu-item-icon">📈</div>
            <span>Statistiques personnelles</span>
        </div>
        <div class="menu-item">
            <div class="menu-item-icon">⚙️</div>
            <span>Paramètres</span>
        </div>
    </div>

    <div class="main-content">
        <div class="header">
            <div>
                <h1>Mes Statistiques</h1>
            </div>
            <div class="user-section">
                <div class="notification-icon">
                    🔔
                    <div class="notification-badge">4</div>
                </div>
                <div class="user-info">
                    <div class="user-avatar">MD</div>
                    <span>Marie Dupont</span>
                </div>
            </div>
        </div>
        <p class="subtitle">Aperçu de vos absences et retards</p>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon green">✓</div>
                <div class="stat-value">87%</div>
                <div class="stat-label">Taux de présence</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon red">✕</div>
                <div class="stat-value">8</div>
                <div class="stat-label">Absences totales</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon yellow">⏱</div>
                <div class="stat-value">5</div>
                <div class="stat-label">Retards ce mois</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon blue">📚</div>
                <div class="stat-value">45</div>
                <div class="stat-label">Cours suivis</div>
            </div>
        </div>

        <div class="charts-section">
            <div class="chart-card">
                <div class="chart-header">
                    <h2 class="chart-title">Évolution mensuelle</h2>
                    <span class="chart-year">2025</span>
                </div>
                <div class="chart-placeholder">
                    <div class="chart-icon">📊</div>
                    <div class="chart-text">Graphique des présences par mois</div>
                    <div class="chart-subtext">Données disponibles prochainement</div>
                </div>
            </div>
            <div class="chart-card">
                <div class="chart-header">
                    <h2 class="chart-title">Répartition par matière</h2>
                </div>
                <div class="chart-placeholder green">
                    <div class="chart-icon">📈</div>
                    <div class="chart-text">Graphique circulaire des absences</div>
                    <div class="chart-subtext">Par matière et par période</div>
                </div>
            </div>
        </div>

        <div class="bottom-section">
            <div class="recent-absences">
                <h2 class="section-title">Absences récentes</h2>
                <div class="absence-item">
                    <div class="absence-info">
                        <div class="absence-dot red"></div>
                        <div class="absence-details">
                            <h4>Mathématiques</h4>
                            <p>15 Jan 2025 - 08:00</p>
                        </div>
                    </div>
                    <div class="absence-badge badge-red">Non justifiée</div>
                </div>
                <div class="absence-item">
                    <div class="absence-info">
                        <div class="absence-dot green"></div>
                        <div class="absence-details">
                            <h4>Communication</h4>
                            <p>12 Jan 2025 - 10:00</p>
                        </div>
                    </div>
                    <div class="absence-badge badge-green">Justifiée</div>
                </div>
                <div class="absence-item">
                    <div class="absence-info">
                        <div class="absence-dot yellow"></div>
                        <div class="absence-details">
                            <h4>Anglais</h4>
                            <p>10 Jan 2025 - 14:00</p>
                        </div>
                    </div>
                    <div class="absence-badge badge-yellow">Retard 15min</div>
                </div>
            </div>

            <div class="subject-stats">
                <h2 class="section-title">Statistiques par matière</h2>
                <div class="subject-item">
                    <div class="subject-info">
                        <div class="subject-icon blue">📐</div>
                        <div>
                            <h4>Mathématiques</h4>
                        </div>
                    </div>
                    <div class="subject-stats-right">
                        <div class="subject-percentage">85%</div>
                        <div class="subject-count">3 absences</div>
                    </div>
                </div>
                <div class="subject-item">
                    <div class="subject-info">
                        <div class="subject-icon purple">💬</div>
                        <div>
                            <h4>Communication</h4>
                        </div>
                    </div>
                    <div class="subject-stats-right">
                        <div class="subject-percentage">92%</div>
                        <div class="subject-count">1 absence</div>
                    </div>
                </div>
                <div class="subject-item">
                    <div class="subject-info">
                        <div class="subject-icon green">🌍</div>
                        <div>
                            <h4>Anglais</h4>
                        </div>
                    </div>
                    <div class="subject-stats-right">
                        <div class="subject-percentage">88%</div>
                        <div class="subject-count">2 retards</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>