import pool from '$lib/server/db';
import type { RequestHandler } from './$types';

function asString(v: unknown): string {
	return v == null ? '' : String(v);
}

function asNumber(v: unknown, fallback: number): number {
	const n = Number(v);
	return Number.isFinite(n) ? n : fallback;
}

/* =========================
   SEARCH ETUDIANT (OK)
========================= */
async function searchStudentsGlobal(search: string, classId?: string | null) {
	const q = search.trim();
	if (!q) return [];

	const like = `%${q}%`;
	const classFilter = classId ? ' AND e.ID_GROUPE = ? ' : '';
	const params: any[] = [like, like, like, like, like, like];
	if (classId) params.push(classId);

	const [rows] = await pool.query(
		`
		SELECT
			e.ID AS idEtudiant,
			e.ID_UTILISATEUR AS idUtilisateur,
			e.EN_ALTERNANCE AS enAlternance,
			CONCAT(u.PRENOM, ' ', u.NOM) AS name,
			u.EMAIL_UNIVERSITAIRE AS email,
			u.TELEPHONE AS telephone,
			g.NOM AS classe,
			g.NUMERO_ANNEE AS numeroAnnee,
			g.ANNEE_UNIVERSITAIRE AS anneeUniversitaire
		FROM ETUDIANT e
		JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
		LEFT JOIN GROUPE g ON g.ID = e.ID_GROUPE
		WHERE
			u.PRENOM LIKE ?
			OR u.NOM LIKE ?
			OR CONCAT(u.PRENOM, ' ', u.NOM) LIKE ?
			OR CAST(e.ID AS CHAR) LIKE ?
			OR CAST(u.ID AS CHAR) LIKE ?
			OR CAST(e.ID_UTILISATEUR AS CHAR) LIKE ?
			${classFilter}
		ORDER BY u.NOM ASC, u.PRENOM ASC
		LIMIT 10
		`,
		params
	);

	return (rows as any[]).map((r) => ({
		idEtudiant: String(r.idEtudiant),
		idUtilisateur: String(r.idUtilisateur),
		name: r.name,
		classe: r.classe ?? '',
		email: r.email ?? '',
		telephone: r.telephone ?? '',
		enAlternance: r.enAlternance == null ? null : Number(r.enAlternance) === 1,
		numeroAnnee: r.numeroAnnee ?? null,
		anneeUniversitaire: r.anneeUniversitaire ?? null
	}));
}

/* =========================
   DASHBOARD CARDS (OK)
========================= */
async function getDashboardCards() {
	const [rowsAbs] = await pool.query(`SELECT COUNT(*) AS nb FROM ABSENCE WHERE JUSTIFIEE = b'0'`);
	const absencesPending = Number((rowsAbs as any[])?.[0]?.nb ?? 0);

	const [rowsJustif] = await pool.query(
		`SELECT COUNT(*) AS nb FROM JUSTIFICATIF WHERE STATUT_VALIDATION IS NULL OR STATUT_VALIDATION = 0`
	);
	const justificatifsToValidate = Number((rowsJustif as any[])?.[0]?.nb ?? 0);

	const [rowsParams] = await pool.query(`SELECT SEUILALERTE FROM PARAMETRES ORDER BY ID ASC LIMIT 1`);
	const seuilAlerte = Number((rowsParams as any[])?.[0]?.SEUILALERTE ?? 3);

	const [rowsCritical] = await pool.query(
		`
		SELECT COUNT(*) AS nb
		FROM (
			SELECT ID_ETUDIANT
			FROM ABSENCE
			GROUP BY ID_ETUDIANT
			HAVING COUNT(*) >= ?
		) t
		`,
		[seuilAlerte]
	);

	const criticalStudents = Number((rowsCritical as any[])?.[0]?.nb ?? 0);

	const [rowsLate] = await pool.query(
		`SELECT COUNT(*) AS nb FROM RETARD WHERE MOTIF IS NULL OR MOTIF = ''`
	);
	const lateUnregularized = Number((rowsLate as any[])?.[0]?.nb ?? 0);

	return {
		absencesPending,
		justificatifsToValidate,
		criticalStudents,
		lateUnregularized
	};
}

/* =========================
   RECENT ABSENCES (OK)
========================= */
async function getRecentAbsences(limit: number) {
	const safeLimit = Math.max(1, Math.min(200, limit));

	const [rows] = await pool.query(
		`
		SELECT
			a.ID AS idAbsence,
			e.ID AS idEtudiant,
			e.ID_UTILISATEUR AS idUtilisateur,
			CONCAT(u.PRENOM, ' ', u.NOM) AS studentName,
			DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
			'-' AS module,
			COALESCE(a.MOTIF, '') AS justificatif,
			'Urgence' AS statut,
			'Valider' AS action
		FROM ABSENCE a
		JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
		JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
		WHERE a.JUSTIFIEE = b'0'
		ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
		LIMIT ?
		`,
		[safeLimit]
	);

	return rows as any[];
}

/* =========================
   🔴 ALERTES IMPORTANTES (NOUVEAU)
========================= */
async function getImportantAlerts() {
	const alerts: any[] = [];

	// 1) Absences urgentes (non justifiées > délai)
	const [rowsUrgence] = await pool.query(
		`
		SELECT
			a.ID AS id,
			CONCAT(u.PRENOM, ' ', u.NOM) AS name,
			TIMESTAMPDIFF(DAY, COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), NOW()) AS ageDays
		FROM ABSENCE a
		JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
		JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
		WHERE a.JUSTIFIEE = b'0'
		  AND TIMESTAMPDIFF(DAY, COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), NOW()) >= 3
		LIMIT 5
		`
	);

	for (const r of rowsUrgence as any[]) {
		alerts.push({
			id: `abs-${r.id}`,
			level: 'red',
			message: `Absence non justifiée depuis ${r.ageDays} jours pour ${r.name}`
		});
	}

	// 2) Justificatifs en attente
	const [rowsJustif] = await pool.query(
		`
		SELECT COUNT(*) AS nb
		FROM JUSTIFICATIF
		WHERE STATUT_VALIDATION IS NULL OR STATUT_VALIDATION = 0
		`
	);

	const nbJustif = Number((rowsJustif as any[])?.[0]?.nb ?? 0);
	if (nbJustif > 0) {
		alerts.push({
			id: 'justif-pending',
			level: 'yellow',
			message: `${nbJustif} justificatif(s) en attente de validation`
		});
	}

	// 3) Info générale
	alerts.push({
		id: 'info',
		level: 'blue',
		message: 'Pensez à vérifier les absences récentes avant la fin de semaine.'
	});

	return alerts;
}

/* =========================
   POST HANDLER
========================= */
export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();

		const action = body?.action ? String(body.action) : '';
		const search = asString(body?.search);
		const classId = body?.classId ? asString(body.classId) : null;
		const studentId = body?.studentId ? String(body.studentId) : '';

		if (search.length >= 1) {
			return new Response(JSON.stringify({
				studentSearchResults: await searchStudentsGlobal(search, classId)
			}), { status: 200 });
		}

		if (action === 'dashboardCards') {
			return new Response(JSON.stringify({
				cards: await getDashboardCards()
			}), { status: 200 });
		}

		if (action === 'recentAbsences') {
			const limit = asNumber(body?.limit, 50);
			return new Response(JSON.stringify({
				recentAbsences: await getRecentAbsences(limit)
			}), { status: 200 });
		}

		if (action === 'importantAlerts') {
			return new Response(JSON.stringify({
				alerts: await getImportantAlerts()
			}), { status: 200 });
		}

		return new Response(JSON.stringify({ error: 'Unknown action', received: body }), {
			status: 400
		});
	} catch (e: any) {
		return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
	}
};
