import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';
import bcrypt from 'bcryptjs';
import type { RowDataPacket } from 'mysql2';
import { logWithUser } from '$lib/server/logger';

export const GET: RequestHandler = async (event) => {
	const { url } = event;
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		// Fetch emergency contacts
		const contactsQuery = `
			SELECT 
				ID as id,
				NOM as name,
				PRENOM as firstName,
				RELATION as relation,
				TELEPHONE as phone,
				EMAIL as email
			FROM CONTACT_URGENCE
			WHERE ID_ETUDIANT = ?
			ORDER BY ID ASC
		`;

		const [contactRows] = await pool.query(contactsQuery, [validation.value]);
		const emergencyContacts = (contactRows as unknown[]).map((row: unknown) => {
			const c = row as Record<string, unknown>;
			logWithUser(
				event,
				'info',
				'Fetched emergency contact | ' +
					JSON.stringify({ contactId: c.id, studentId: validation.value })
			);
			return {
				id: c.id,
				name: c.name || '',
				firstName: c.firstName || '',
				relation: c.relation || '',
				phone: c.phone || '',
				email: c.email || ''
			};
		});
		logWithUser(
			event,
			'info',
			'Total emergency contacts fetched | ' +
				JSON.stringify({ count: emergencyContacts.length, studentId: validation.value })
		);
		return json({
			notificationPreferences: {
				emailNotifications: true,
				smsNotifications: false,
				reminders: true
			},
			emergencyContacts
		});
	} catch (error) {
		logWithUser(event, 'error', 'Failed to fetch settings | ' + JSON.stringify({ error }));
		return createErrorResponse(error, 'Failed to fetch settings');
	}
};

export const PATCH: RequestHandler = async (event) => {
	const { request, url } = event;
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const data = await request.json();
		const { notificationPreferences } = data;

		// Update notification preferences
		if (notificationPreferences) {
			const { emailNotifications, smsNotifications, reminders } = notificationPreferences;
			const prefQuery = `
				UPDATE USER_PREFERENCES 
				SET email_notifications = ?, sms_notifications = ?, reminders = ?
				WHERE ID_USER = ?
			`;
			await pool.query(prefQuery, [
				emailNotifications ? 1 : 0,
				smsNotifications ? 1 : 0,
				reminders ? 1 : 0,
				validation.value
			]);
			logWithUser(
				event,
				'info',
				'Updated notification preferences | ' +
					JSON.stringify({ studentId: validation.value, notificationPreferences })
			);
		}
		logWithUser(
			event,
			'info',
			'Settings updated successfully | ' + JSON.stringify({ studentId: validation.value })
		);
		return json({ success: true, message: 'Settings updated successfully' });
	} catch (error) {
		logWithUser(event, 'error', 'Failed to update settings | ' + JSON.stringify({ error }));
		return createErrorResponse(error, 'Failed to update settings');
	}
};

export const POST: RequestHandler = async (event) => {
	const { request, url } = event;
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const actualStudentId = validation.value;
		const data = await request.json();
		const { action, contact, oldPassword, newPassword } = data;

		if (action === 'add_contact') {
			const { name, firstName, relation, phone, email } = contact;
			const insertQuery = `
				INSERT INTO CONTACT_URGENCE (ID_ETUDIANT, NOM, PRENOM, RELATION, TELEPHONE, EMAIL)
				VALUES (?, ?, ?, ?, ?, ?)
			`;
			const [result] = await pool.query(insertQuery, [
				actualStudentId,
				name,
				firstName,
				relation,
				phone,
				email
			]);
			const insertResult = result as { insertId: number };
			logWithUser(
				event,
				'info',
				'Added new emergency contact | ' +
					JSON.stringify({ contactId: insertResult.insertId, studentId: actualStudentId })
			);
			return json({
				success: true,
				contact: {
					id: insertResult.insertId,
					name,
					firstName,
					relation,
					phone,
					email
				}
			});
		}

		if (action === 'update_contact') {
			const { id, name, firstName, relation, phone, email } = contact;
			const updateQuery = `
				UPDATE CONTACT_URGENCE 
				SET NOM = ?, PRENOM = ?, RELATION = ?, TELEPHONE = ?, EMAIL = ?
				WHERE ID = ? AND ID_ETUDIANT = ?
			`;
			await pool.query(updateQuery, [name, firstName, relation, phone, email, id, actualStudentId]);
			logWithUser(
				event,
				'info',
				'Updated emergency contact | ' +
					JSON.stringify({ contactId: id, studentId: actualStudentId })
			);
			return json({ success: true, message: 'Contact updated' });
		}

		if (action === 'delete_contact') {
			const { id } = contact;
			const deleteQuery = `DELETE FROM CONTACT_URGENCE WHERE id = ? AND ID_ETUDIANT = ?`;
			await pool.query(deleteQuery, [id, actualStudentId]);
			logWithUser(
				event,
				'info',
				'Deleted emergency contact | ' +
					JSON.stringify({ contactId: id, studentId: actualStudentId })
			);
			return json({ success: true, message: 'Contact deleted' });
		}

		if (action === 'change_password') {
			if (!oldPassword || !newPassword) {
				logWithUser(
					event,
					'warn',
					'Missing password fields in change password request | ' +
						JSON.stringify({ studentId: actualStudentId })
				);
				return json({ error: 'Missing password fields' }, { status: 400 });
			}

			try {
				// Fetch current password hash
				const [userRows] = await pool.query<RowDataPacket[]>(
					'SELECT MOT_DE_PASSE FROM UTILISATEUR WHERE ID = ?',
					[actualStudentId]
				);

				if (userRows.length === 0) {
					logWithUser(
						event,
						'warn',
						'User record not found for change password request | ' +
							JSON.stringify({ studentId: actualStudentId })
					);
					return json({ error: 'User not found' }, { status: 404 });
				}

				const currentPasswordHash = userRows[0].MOT_DE_PASSE;

				// Verify old password
				const isOldPasswordValid = await bcrypt.compare(oldPassword, currentPasswordHash);
				if (!isOldPasswordValid) {
					logWithUser(
						event,
						'warn',
						'Incorrect old password in change password request | ' +
							JSON.stringify({ studentId: actualStudentId })
					);
					return json({ error: 'Ancien mot de passe incorrect' }, { status: 400 });
				}

				// Hash new password
				const hashedNewPassword = await bcrypt.hash(newPassword, 10);

				// Update password
				await pool.query('UPDATE UTILISATEUR SET MOT_DE_PASSE = ? WHERE ID = ?', [
					hashedNewPassword,
					actualStudentId
				]);
				logWithUser(
					event,
					'info',
					'Password changed successfully | ' + JSON.stringify({ studentId: actualStudentId })
				);
				return json({ success: true, message: 'Mot de passe modifié avec succès' });
			} catch (err) {
				logWithUser(
					event,
					'error',
					'Failed to change password | ' +
						JSON.stringify({ error: err, studentId: actualStudentId })
				);
				return createErrorResponse(err, 'Failed to change password');
			}
		}
		logWithUser(
			event,
			'warn',
			'Invalid action in settings request | ' +
				JSON.stringify({ action, studentId: actualStudentId })
		);
		return json({ error: 'Invalid action' }, { status: 400 });
	} catch (error) {
		logWithUser(
			event,
			'error',
			'Failed to manage emergency contacts | ' + JSON.stringify({ error })
		);
		return createErrorResponse(error, 'Failed to manage emergency contacts');
	}
};
