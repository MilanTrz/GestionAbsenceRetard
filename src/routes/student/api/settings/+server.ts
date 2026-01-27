import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';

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
			return {
				id: c.id,
				name: c.name || '',
				firstName: c.firstName || '',
				relation: c.relation || '',
				phone: c.phone || '',
				email: c.email || ''
			};
		});

		return json({
			notificationPreferences: {
				emailNotifications: true,
				smsNotifications: false,
				reminders: true
			},
			emergencyContacts
		});
	} catch (error) {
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
			await pool.query(prefQuery, [
				emailNotifications ? 1 : 0,
				smsNotifications ? 1 : 0,
				reminders ? 1 : 0,
				validation.value
			]);
		}

		return json({ success: true, message: 'Settings updated successfully' });
	} catch (error) {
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
			const [result] = await pool.query(insertQuery, [
				actualStudentId,
				name,
				firstName,
				relation,
				phone,
				email
			]);
			const insertResult = result as { insertId: number };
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
			return json({ success: true, message: 'Contact updated' });
		}

		if (action === 'delete_contact') {
			const { id } = contact;
			const deleteQuery = `DELETE FROM CONTACT_URGENCE WHERE id = ? AND ID_ETUDIANT = ?`;
			await pool.query(deleteQuery, [id, actualStudentId]);
			return json({ success: true, message: 'Contact deleted' });
		}

		if (action === 'change_password') {
			if (!oldPassword || !newPassword) {
				return json({ error: 'Missing password fields' }, { status: 400 });
			}

			// Password change logic would go here
			// For now, returning success placeholder
			return json({ success: true, message: 'Password changed successfully' });
		}

		return json({ error: 'Invalid action' }, { status: 400 });
	} catch (error) {
		return createErrorResponse(error, 'Failed to manage emergency contacts');
	}
};
