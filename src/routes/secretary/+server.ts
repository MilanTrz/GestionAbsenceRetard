import pool from '$lib/server/db';
import type { RequestHandler } from './$types';
import PDFDocument from 'pdfkit';

function asString(v: unknown): string {
	return v == null ? '' : String(v);
}

function asNumber(v: unknown, fallback: number): number {
	const n = Number(v);
	return Number.isFinite(n) ? n : fallback;
}

function clamp(n: number, min: number, max: number) {
	return Math.max(min, Math.min(max, n));
}

function json(data: unknown, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

async function getClassesList() {
	const [rows] = await pool.query(
		`
		SELECT ID, NOM, NUMERO_ANNEE
		FROM GROUPE
		ORDER BY NUMERO_ANNEE ASC, NOM ASC
		`
	);

	return (rows as any[]).map((r) => {
		const nom = r.NOM ?? `Groupe ${r.ID}`;
		const annee = r.NUMERO_ANNEE != null ? `A${r.NUMERO_ANNEE}` : '';
		const label = [nom, annee].filter(Boolean).join(' - ');
		return { id: String(r.ID), label };
	});
}

async function getStudentsForClass(classId: string) {
	const [rows] = await pool.query(
		`
		SELECT
			u.NOM AS nom,
			u.PRENOM AS prenom,
			g.NUMERO_ANNEE AS groupeNumero,
			g.NOM AS groupeNom
		FROM ETUDIANT e
		JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
		LEFT JOIN GROUPE g ON g.ID = e.ID_GROUPE
		WHERE e.ID_GROUPE = ?
		ORDER BY u.NOM ASC, u.PRENOM ASC
		`,
		[classId]
	);

	return (rows as any[]).map((r) => ({
		nom: r.nom ?? '',
		prenom: r.prenom ?? '',
		numeroGroupe: r.groupeNumero != null ? String(r.groupeNumero) : '-'
	}));
}

async function getClassLabel(classId: string) {
	const [rows] = await pool.query(
		`
		SELECT ID, NOM, NUMERO_ANNEE
		FROM GROUPE
		WHERE ID = ?
		LIMIT 1
		`,
		[classId]
	);

	const r = (rows as any[])?.[0];
	if (!r) return `Classe ${classId}`;
	const nom = r.NOM ?? `Groupe ${r.ID}`;
	const annee = r.NUMERO_ANNEE != null ? `A${r.NUMERO_ANNEE}` : '';
	return [nom, annee].filter(Boolean).join(' - ');
}

async function searchStudentsGlobal(search: string, classId?: string | null) {
	const q = search.trim();
	if (!q) return [];

	const like = `%${q}%`;

	const params: any[] = [like, like, like, like, like, like];

	if (classId) {
		params.push(classId);
	}

	const classFilter = classId ? 'AND g.ID = ?' : '';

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
			g.NUMERO_ANNEE AS numeroAnnee
		FROM ETUDIANT e
		JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
		LEFT JOIN GROUPE g ON g.ID = e.ID_GROUPE
		WHERE (
			u.PRENOM LIKE ?
			OR u.NOM LIKE ?
			OR CONCAT(u.PRENOM, ' ', u.NOM) LIKE ?
			OR CAST(e.ID AS CHAR) LIKE ?
			OR CAST(u.ID AS CHAR) LIKE ?
			OR CAST(e.ID_UTILISATEUR AS CHAR) LIKE ?
		) ${classFilter}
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
		numeroAnnee: r.numeroAnnee ?? null
	}));
}

async function getIndividualStudent(studentId: string) {
	const [rows] = await pool.query(
		`
		SELECT
			e.ID AS id,
			e.ID_UTILISATEUR AS userId,
			e.EN_ALTERNANCE AS enAlternance,
			CONCAT(u.PRENOM, ' ', u.NOM) AS name,
			u.EMAIL_UNIVERSITAIRE AS email,
			u.TELEPHONE AS telephone,
			g.NOM AS classe
		FROM ETUDIANT e
		JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
		LEFT JOIN GROUPE g ON g.ID = e.ID_GROUPE
		WHERE e.ID = ?
		LIMIT 1
		`,
		[studentId]
	);

	const r = (rows as any[])?.[0];
	if (!r) return null;

	return {
		id: String(r.id),
		userId: String(r.userId),
		name: r.name ?? '',
		email: r.email ?? '',
		telephone: r.telephone ?? '',
		classe: r.classe ?? '',
		enAlternance: r.enAlternance == null ? null : Number(r.enAlternance) === 1
	};
}

async function getDashboardCards() {
	const [rowsAbs] = await pool.query(`SELECT COUNT(*) AS nb FROM ABSENCE WHERE JUSTIFIEE = b'0'`);
	const absencesPending = Number((rowsAbs as any[])?.[0]?.nb ?? 0);

	const [rowsJustif] = await pool.query(
		`SELECT COUNT(*) AS nb FROM JUSTIFICATIF WHERE STATUT_VALIDATION IS NULL OR STATUT_VALIDATION = 0`
	);
	const justificatifsToValidate = Number((rowsJustif as any[])?.[0]?.nb ?? 0);

	const [rowsParams] = await pool.query(
		`SELECT SEUILALERTE FROM PARAMETRES ORDER BY ID ASC LIMIT 1`
	);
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


async function getRecentAbsencesPaged(page: number, pageSize: number, orderBy: string = 'date', sortDirection: string = 'DESC', studentId: string | null = null) {
	const safePageSize = clamp(pageSize, 1, 200);

	const [rowsCount] = await pool.query(`
		SELECT COUNT(*) AS total
		FROM ABSENCE
	`);

	const totalRows = Number((rowsCount as any[])?.[0]?.total ?? 0);

	const totalPages = Math.max(1, Math.ceil(totalRows / safePageSize));

	const safePage = clamp(Math.max(1, page), 1, totalPages);

	const offset = (safePage - 1) * safePageSize;

	const [rows] = await pool.query(
		`
		SELECT
			a.ID AS idAbsence,

			e.ID AS idEtudiant,
			e.ID_UTILISATEUR AS idUtilisateur,

			CONCAT(u.PRENOM, ' ', u.NOM) AS studentName,

			DATE_FORMAT(
				COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE),
				'%Y-%m-%d %H:%i'
			) AS date,

			COALESCE(c.INTITULE, '-') AS module,

			'Absence' AS type,

			COALESCE(a.MOTIF, '') AS justificatif,

			(
				SELECT j2.ID
				FROM JUSTIFICATIF j2
				WHERE j2.ID_ABSENCE = a.ID
				ORDER BY j2.DATE_DEPOT DESC
				LIMIT 1
			) AS idJustificatif,

			(
				SELECT COALESCE(j2.FICHIER_URL, '')
				FROM JUSTIFICATIF j2
				WHERE j2.ID_ABSENCE = a.ID
				ORDER BY j2.DATE_DEPOT DESC
				LIMIT 1
			) AS justificatifUrl,

			CASE
				WHEN a.JUSTIFIEE = b'1' THEN 'Justifiée'
				ELSE 'Non justifiée'
			END AS statut

		FROM ABSENCE a

		JOIN ETUDIANT e
			ON e.ID = a.ID_ETUDIANT

		JOIN UTILISATEUR u
			ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)

		LEFT JOIN SEANCE s
			ON DATE(s.DATE_SEANCE) = DATE(a.DEBUT_ABSENCE)

		LEFT JOIN COURS c
			ON c.ID = s.ID_COURS
		WHERE (? IS NULL OR e.ID = ?)
		ORDER BY ${orderBy} ${sortDirection}
		LIMIT ? OFFSET ?
		`,
		[
		studentId,
		studentId,
		safePageSize,
		offset
	]
	);

	return {
		rows: rows as any[],
		pagination: {
			page: safePage,
			pageSize: safePageSize,
			totalRows,
			totalPages
		}
	};
}

async function deleteAbsence(idAbsence: string) {
	await pool.query(
		`
		DELETE FROM JUSTIFICATIF
		WHERE ID_ABSENCE = ?
		`,
		[idAbsence]
	);

	await pool.query(
		`
		DELETE FROM ABSENCE
		WHERE ID = ?
		`,
		[idAbsence]
	);

	return { ok: true };
}

async function editAbsence(payload: {
	idAbsence: string;
	debutAbsence: string | null;
	motif: string;
	justifiee: number;
}) {
	await pool.query(
		`
		UPDATE ABSENCE
		SET 
			DEBUT_ABSENCE = ?,
			MOTIF = ?,
			JUSTIFIEE = ?
		WHERE ID = ?
		`,
		[
			payload.debutAbsence,
			payload.motif,
			payload.justifiee ? 1 : 0,
			payload.idAbsence
		]
	);

	return { ok: true };
}

async function getImportantAlerts() {
	const alerts: any[] = [];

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
			message: `Absence non justifiee depuis ${r.ageDays} jours pour ${r.name}`
		});
	}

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

	alerts.push({
		id: 'info',
		level: 'blue',
		message: 'Pensez a verifier les absences recentes.'
	});

	return alerts;
}

async function getSeancesForStudentDate(studentId: string, date: string) {
	const [rowsGroup] = await pool.query(`SELECT ID_GROUPE AS idGroupe FROM ETUDIANT WHERE ID = ?`, [
		studentId
	]);
	const idGroupe = (rowsGroup as any[])?.[0]?.idGroupe;
	if (!idGroupe) return [];

	const [rows] = await pool.query(
		`
		SELECT
			s.ID AS idSeance,
			DATE_FORMAT(s.DATE_SEANCE, '%Y-%m-%d') AS date,
			DATE_FORMAT(s.HEURE_DEBUT, '%H:%i') AS heureDebut,
			DATE_FORMAT(s.HEURE_FIN, '%H:%i') AS heureFin,
			COALESCE(c.INTITULE, '-') AS cours
		FROM SEANCE s
		LEFT JOIN COURS c ON c.ID = s.ID_COURS
		WHERE s.ID_GROUPE = ?
			AND s.DATE_SEANCE = ?
		ORDER BY s.HEURE_DEBUT ASC
		`,
		[idGroupe, date]
	);

	return (rows as any[]).map((r) => ({
		idSeance: String(r.idSeance),
		date: r.date,
		heureDebut: r.heureDebut,
		heureFin: r.heureFin,
		cours: r.cours ?? '-'
	}));
}

async function createAbsence(payload: {
	studentId: string;
	debutAbsence: string | null;
	finAbsence: string | null;
	motif: string;
}) {
	const motif = asString(payload.motif).slice(0, 45);
	const saisiePar = 'secretary';
	
	const studentId = Number(payload.studentId);

	if (!Number.isFinite(studentId)) {
		throw new Error('Invalid studentId: ' + payload.studentId);
	}


	const [result] = await pool.query(
		`INSERT INTO ABSENCE 
		(ID_ETUDIANT, JUSTIFIEE, DATE_SAISIE, SAISIE_PAR, MOTIF, DEBUT_ABSENCE, FIN_ABSENCE)
		VALUES (?, b'0', CURRENT_TIMESTAMP(), ?, ?, ?, ?)`,
		[studentId, saisiePar, motif, payload.debutAbsence, payload.finAbsence]
	);
	
	const insertId = (result as any)?.insertId ?? null;
	const affectedRows = (result as any)?.affectedRows ?? null;

	return { ok: true, insertId, affectedRows };
}

type EventDTO = {
	id: string;
	start: string;
	end: string;
	location?: string | null;
};

function toMySQLDate(d: string) {
	return new Date(d).toISOString().slice(0, 19).replace('T', ' ');
}


async function getOrCreateSeance(ev: EventDTO) {
	const [rows] = await pool.query(
		`
		SELECT ID
		FROM SEANCE
		WHERE ICS_UID = ?
		LIMIT 1
		`,
		[ev.id]
	);

	if ((rows as any[]).length > 0) {
		return (rows as any[])[0].ID;
	}

	const start = new Date(ev.start);
	const end = new Date(ev.end);

	const dateSeance = start.toISOString().split('T')[0];

	const heureDebut = start.toTimeString().slice(0, 8);
	const heureFin = end.toTimeString().slice(0, 8);

	const [result] = await pool.query(
		`
		INSERT INTO SEANCE (
			ICS_UID,
			DATE_SEANCE,
			HEURE_DEBUT,
			HEURE_FIN,
			EST_EVALUATION
		)
		VALUES (?, ?, ?, ?, 0)
		`,
		[
			ev.id,
			dateSeance,
			heureDebut,
			heureFin
		]
	);

	return (result as any).insertId;
}

async function createRetard(payload: { studentId: string; event: EventDTO; motif: string }) {
	const motif = asString(payload.motif).slice(0, 50);

	const seanceId = await getOrCreateSeance(payload.event);

	await pool.query(
		`
		INSERT INTO RETARD (ID_ETUDIANT, ID_SEANCE, MOTIF, SAISIE_PAR, DATE_SAISIE)
		VALUES (?, ?, ?, ?, NOW())
		`,
		[
			payload.studentId,
			seanceId,
			motif,
			'secretary'
		]
	);

	return { ok: true, seanceId };
}

async function validateJustificatif(idJustificatif: string, idAbsence: string) {
	const validePar = 'secretary';
	await pool.query(
		`
		UPDATE JUSTIFICATIF
		SET STATUT_VALIDATION = 1,
			VALIDEE_PAR = ?,
			DATE_VALIDATION = CURRENT_TIMESTAMP()
		WHERE ID = ?
		`,
		[validePar, idJustificatif]
	);

	await pool.query(`UPDATE ABSENCE SET JUSTIFIEE = b'1' WHERE ID = ?`, [idAbsence]);

	return { ok: true };
}

async function refuseJustificatif(idJustificatif: string) {
	const validePar = 'secretary';
	await pool.query(
		`
		UPDATE JUSTIFICATIF
		SET STATUT_VALIDATION = 2,
			VALIDEE_PAR = ?,
			DATE_VALIDATION = CURRENT_TIMESTAMP()
		WHERE ID = ?
		`,
		[validePar, idJustificatif]
	);

	return { ok: true };
}

function docToBuffer(doc: InstanceType<typeof PDFDocument>): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		const chunks: Buffer[] = [];
		doc.on('data', (c: Uint8Array | string) =>
			chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c))
		);
		doc.on('end', () => resolve(Buffer.concat(chunks)));
		doc.on('error', reject);
		doc.end();
	});
}

async function buildAttendanceSheetPdf(classId: string) {
	const classLabel = await getClassLabel(classId);
	const students = await getStudentsForClass(classId);

	const doc = new PDFDocument({ size: 'A4', margin: 40 });

	doc.fontSize(18).text("Feuille d'appel", { align: 'left' });
	doc.moveDown(0.5);
	doc.fontSize(12).text(`Classe : ${classLabel}`);
	doc.moveDown(0.8);
	doc
		.fontSize(11)
		.text(
			'Cours : ________________________________    Date : ____ / ____ / ______    Heure : ____ : ____'
		);
	doc.moveDown(0.8);

	const pageWidth = doc.page.width;
	const margin = doc.page.margins.left;
	const usable = pageWidth - doc.page.margins.left - doc.page.margins.right;

	const colNom = 170;
	const colPrenom = 160;
	const colGroupe = 120;
	const colSign = usable - (colNom + colPrenom + colGroupe);

	const startX = margin;
	let y = doc.y;

	const rowH = 22;

	function cell(x: number, y: number, w: number, h: number, text: string, bold = false) {
		doc.rect(x, y, w, h).stroke();
		doc
			.font(bold ? 'Helvetica-Bold' : 'Helvetica')
			.fontSize(10)
			.text(text, x + 6, y + 6, {
				width: w - 12,
				height: h - 12,
				ellipsis: true
			});
	}

	function header() {
		cell(startX, y, colNom, rowH, 'Nom', true);
		cell(startX + colNom, y, colPrenom, rowH, 'Prenom', true);
		cell(startX + colNom + colPrenom, y, colGroupe, rowH, 'Numero du groupe', true);
		cell(startX + colNom + colPrenom + colGroupe, y, colSign, rowH, 'Signature', true);
		y += rowH;
	}

	header();

	for (const s of students) {
		if (y + rowH > doc.page.height - doc.page.margins.bottom) {
			doc.addPage();
			y = doc.page.margins.top;
			header();
		}

		cell(startX, y, colNom, rowH, s.nom ?? '');
		cell(startX + colNom, y, colPrenom, rowH, s.prenom ?? '');
		cell(startX + colNom + colPrenom, y, colGroupe, rowH, s.numeroGroupe ?? '-');
		cell(startX + colNom + colPrenom + colGroupe, y, colSign, rowH, '');
		y += rowH;
	}

	return docToBuffer(doc);
}

<<<<<<< HEAD

export const POST: RequestHandler = async ({ request }: { request: Request }) => {
=======
export const POST: RequestHandler = async ({ request }) => {
>>>>>>> fix/admin-manager
	try {
		const body = await request.json().catch(() => ({}) as any);

		const action = body?.action ? String(body.action) : '';
		const search = asString(body?.search);
		const classId = body?.classId ? asString(body.classId) : null;
		const studentId = body?.studentId ? asString(body.studentId) : null;

		if (action === 'classesList') {
			const classes = await getClassesList();
			return json({ classes });
		}

		if (action === 'studentsForClass') {
			const cid = asString(body?.classId);
			if (!cid) return json({ error: 'Missing classId' }, 400);

			const students = await getStudentsForClass(cid);
			return json({ students });
		}

		if (action === 'attendanceSheetPdf') {
			const cid = asString(body?.classId);
			if (!cid) return json({ error: 'Missing classId' }, 400);

			const classLabel = await getClassLabel(cid);
			const pdf = await buildAttendanceSheetPdf(cid);

			const safeName = classLabel
				.replace(/[^a-zA-Z0-9_-]+/g, '_')
				.replace(/^_+|_+$/g, '')
				.slice(0, 60);

			return new Response(new Uint8Array(pdf), {
				status: 200,
				headers: {
					'Content-Type': 'application/pdf',
					'Content-Disposition': `attachment; filename="feuille_appel_${safeName || cid}.pdf"`
				}
			});
		}

		if (action === 'validateJustificatif') {
			const idJustificatif = asString(body?.idJustificatif);
			const idAbsence = asString(body?.idAbsence);
			if (!idJustificatif || !idAbsence)
				return json({ error: 'Missing idJustificatif or idAbsence' }, 400);

			return json(await validateJustificatif(idJustificatif, idAbsence));
		}

		if (action === 'refuseJustificatif') {
			const idJustificatif = asString(body?.idJustificatif);
			if (!idJustificatif) return json({ error: 'Missing idJustificatif' }, 400);

			return json(await refuseJustificatif(idJustificatif));
		}

		if (action === 'individualStudent') {
			const sid = asString(body?.studentId);
			if (!sid) return json({ error: 'Missing studentId' }, 400);

			const individualStudent = await getIndividualStudent(sid);
			return json({ individualStudent });
		}

		if (action === '' && search.trim().length > 0) {
			const studentSearchResults = await searchStudentsGlobal(search, classId);
			return json({ studentSearchResults });
		}

		if (action === 'dashboardCards') {
			const cards = await getDashboardCards();
			return json({ cards });
		}

		if (action === 'recentAbsences') {
			const page = asNumber(body?.page, 1);
			const pageSize = asNumber(body?.pageSize, 10);
			const sortColumn = asString(body?.sortColumn) || 'date';
			const sortDirection = asString(body?.sortDirection) === 'asc' ? 'ASC' : 'DESC';	
			const allowedSort: Record<string, string> = {
				student: 'studentName',
				module: 'module',
				date: 'date',
				type: 'type',
				status: 'statut'
			};

			const orderBy = allowedSort[sortColumn] || 'date';
			const { rows, pagination } = await getRecentAbsencesPaged(
				page,
				pageSize,
				orderBy,
				sortDirection,
				studentId
			);
			return json({ recentAbsences: rows, pagination });
		}

		if (action === 'importantAlerts') {
			const alerts = await getImportantAlerts();
			return json({ alerts });
		}

		if (action === 'seancesForStudentDate') {
			const sid = asString(body?.studentId);
			const date = asString(body?.date);
			if (!sid || !date) return json({ error: 'Missing studentId or date' }, 400);

			const seances = await getSeancesForStudentDate(sid, date);
			return json({ seances });
		}

		if (action === 'createAbsence') {
			const sid = asString(body?.studentId);
			const debutAbsence = body?.debutAbsence ? asString(body.debutAbsence) : null;
			const finAbsence = body?.finAbsence ? asString(body.finAbsence) : null;
			const motif = asString(body?.motif);

			if (!sid) return json({ error: 'Missing studentId' }, 400);

			return json(await createAbsence({ studentId: sid, debutAbsence, finAbsence, motif }));
		}

		if (action === 'createRetard') {
			const sid = asString(body?.studentId);
			const event = body?.event ? (body.event as EventDTO) : null;
			const motif = asString(body?.motif);

			if (!sid || !event) return json({ error: 'Missing studentId or event	' }, 400);

			return json(await createRetard({ studentId: sid, event, motif }));
		}
		if (action === 'deleteAbsence') {
			const idAbsence = asString(body?.idAbsence);

			if (!idAbsence) {
				return json({ error: 'Missing idAbsence' }, 400);
			}

			return json(await deleteAbsence(idAbsence));
		}
		if (action === 'editAbsence') {
			const idAbsence = asString(body?.idAbsence);
			const debutAbsence = body?.debutAbsence ? asString(body.debutAbsence) : null;
			const motif = asString(body?.motif);
			const justifiee = asNumber(body?.justifiee, 0);

			if (!idAbsence) {
				return json({ error: 'Missing idAbsence' }, 400);
			}

			return json(
				await editAbsence({
					idAbsence,
					debutAbsence,
					motif,
					justifiee
				})
			);
		}
		return json({ error: 'Unknown action', received: body ?? null }, 400);
	} catch (error: any) {
		console.error(error);
		return json(
			{
				error: String(error?.message ?? error),
				stack: String(error?.stack ?? '')
			},
			500
		);
	}
};
