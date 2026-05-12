import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { logWithUser } from '$lib/server/logger';

export const POST: RequestHandler = async (event) => {
	const { request } = event;
	try {
		const formData = await request.formData();
		const file = formData.get('file') as File | null;
		const prefix = formData.get('prefix') as string | null;

		if (!file || file.size === 0) {
			logWithUser(event, 'warn', 'No file provided in upload request');
			return json({ error: 'No file provided' }, { status: 400 });
		}

		// Create uploads directory if it doesn't exist
		const uploadsDir = join(process.cwd(), 'uploads');
		await mkdir(uploadsDir, { recursive: true });

		// Generate unique filename
		const timestamp = Date.now();
		const sanitizedName = file.name.replaceAll(/[^a-zA-Z0-9.-]/g, '_');
		const sanitizedPrefix = prefix?.replaceAll(/[^a-zA-Z0-9.-]/g, '_') || '';
		const filename = sanitizedPrefix
			? `${sanitizedPrefix}-${timestamp}-${sanitizedName}`
			: `${timestamp}-${sanitizedName}`;
		const filepath = join(uploadsDir, filename);

		// Write file to disk
		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
		await writeFile(filepath, buffer);

		// Return the URL path
		const fileUrl = `/uploads/${filename}`;
		logWithUser(
			event,
			'info',
			'File uploaded successfully | ' + JSON.stringify({ filename, fileUrl })
		);
		return json({
			success: true,
			fileUrl,
			filename
		});
	} catch (error) {
		logWithUser(event, 'error', 'Error uploading file | ' + JSON.stringify({ error }));
		const message = error instanceof Error ? error.message : String(error);
		console.error('API Error in /student/api/upload:', message);
		return json({ error: `Failed to upload file. ${message}` }, { status: 500 });
	}
};
