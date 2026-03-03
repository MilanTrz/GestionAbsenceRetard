import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';
import bcrypt from 'bcryptjs';
import type { RowDataPacket } from 'mysql2';
import { Logger } from '$lib/server/logger';

export const GET: RequestHandler = async ({ url }) => {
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
			Logger.info('Fetched emergency contact', { contactId: c.id, studentId: validation.value });
			return {
				id: c.id,
				name: c.name || '',
				firstName: c.firstName || '',
				relation: c.relation || '',
				phone: c.phone || '',
				email: c.email || ''
			};
		});
		Logger.info('Total emergency contacts fetched', { count: emergencyContacts.length, studentId: validation.value });
		return json({
			notificationPreferences: {
				emailNotifications: true,
				smsNotifications: false,
				reminders: true
			},
			emergencyContacts
		});
	} catch (error) {
		Logger.error('Failed to fetch settings', { error });
		return createErrorResponse(error, 'Failed to fetch settings');
	}
};

export const PATCH: RequestHandler = async ({ request, url }) => {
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
			await pool.query(prefQuery, [emailNotifications ? 1 : 0, smsNotifications ? 1 : 0, reminders ? 1 : 0, validation.value]);
			Logger.info('Updated notification preferences', { studentId: validation.value, notificationPreferences });
		}
		Logger.info('Settings updated successfully', { studentId: validation.value });
		return json({ success: true, message: 'Settings updated successfully' });
	} catch (error) {
		Logger.error('Failed to update settings', { error });
		return createErrorResponse(error, 'Failed to update settings');
	}
};

export const POST: RequestHandler = async ({ request, url }) => {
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
			const [result] = await pool.query(insertQuery, [actualStudentId, name, firstName, relation, phone, email]);
			const insertResult = result as { insertId: number };
			Logger.info('Added new emergency contact', { contactId: insertResult.insertId, studentId: actualStudentId });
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
			Logger.info('Updated emergency contact', { contactId: id, studentId: actualStudentId });
			return json({ success: true, message: 'Contact updated' });
		}

		if (action === 'delete_contact') {
			const { id } = contact;
			const deleteQuery = `DELETE FROM CONTACT_URGENCE WHERE id = ? AND ID_ETUDIANT = ?`;
			await pool.query(deleteQuery, [id, actualStudentId]);
			Logger.info('Deleted emergency contact', { contactId: id, studentId: actualStudentId });
			return json({ success: true, message: 'Contact deleted' });
		}

		if (action === 'change_password') {
			if (!oldPassword || !newPassword) {
				Logger.warn('Missing password fields in change password request', { studentId: actualStudentId });
				return json({ error: 'Missing password fields' }, { status: 400 });
			}

			try {
				// Fetch current password hash
				const [userRows] = await pool.query<RowDataPacket[]>(
					'SELECT MOT_DE_PASSE FROM UTILISATEUR WHERE ID = ?',
					[actualStudentId]
				);

				if (userRows.length === 0) {
					Logger.warn('User record not found for change password request', { studentId: actualStudentId });
					return json({ error: 'User not found' }, { status: 404 });
				}

				const currentPasswordHash = userRows[0].MOT_DE_PASSE;

				// Verify old password
				const isOldPasswordValid = await bcrypt.compare(oldPassword, currentPasswordHash);
				if (!isOldPasswordValid) {
					Logger.warn('Incorrect old password in change password request', { studentId: actualStudentId });
					return json({ error: 'Ancien mot de passe incorrect' }, { status: 400 });
				}

				// Hash new password
				const hashedNewPassword = await bcrypt.hash(newPassword, 10);

				// Update password
				await pool.query(
					'UPDATE UTILISATEUR SET MOT_DE_PASSE = ? WHERE ID = ?',
					[hashedNewPassword, actualStudentId]
				);
				Logger.info('Password changed successfully', { studentId: actualStudentId });
				return json({ success: true, message: 'Mot de passe modifié avec succès' });
			} catch (err) {
				Logger.error('Failed to change password', { error: err, studentId: actualStudentId });
				return createErrorResponse(err, 'Failed to change password');
			}
		}
		Logger.warn('Invalid action in settings request', { action, studentId: actualStudentId });
		return json({ error: 'Invalid action' }, { status: 400 });
	} catch (error) {
		Logger.error('Failed to manage emergency contacts', { error });
		return createErrorResponse(error, 'Failed to manage emergency contacts');
	}
};
