import { beforeEach, describe, expect, it, vi } from 'vitest';

const { writeRecordsMock, readFileSyncMock, logWithUserMock } = vi.hoisted(() => ({
	writeRecordsMock: vi.fn(),
	readFileSyncMock: vi.fn(),
	logWithUserMock: vi.fn()
}));

vi.mock('csv-writer', () => ({
	createObjectCsvWriter: vi.fn(() => ({
		writeRecords: writeRecordsMock
	}))
}));

vi.mock('fs', () => ({
	readFileSync: readFileSyncMock
}));

vi.mock('$lib/server/logger', () => ({
	logWithUser: logWithUserMock
}));

import { GET } from './+server';

describe('GET /api/export/template', () => {
	beforeEach(() => {
		writeRecordsMock.mockReset();
		readFileSyncMock.mockReset();
		logWithUserMock.mockReset();
		readFileSyncMock.mockReturnValue(Buffer.from('id,Prenom,Nom'));
	});

	it('returns a users CSV template', async () => {
		writeRecordsMock.mockResolvedValueOnce(undefined);

		const response = await GET({
			url: new URL('http://localhost/api/export/template?type=users')
		} as Parameters<typeof GET>[0]);
		const body = await response.text();

		expect(writeRecordsMock).toHaveBeenCalledWith([]);
		expect(readFileSyncMock).toHaveBeenCalledWith('src/lib/csvexport/template.csv');
		expect(response.status).toBe(200);
		expect(response.headers.get('content-disposition')).toContain('template_users.csv');
		expect(body).toContain('id,Prenom,Nom');
	});

	it('rejects unknown template types', async () => {
		const response = await GET({
			url: new URL('http://localhost/api/export/template?type=unknown')
		} as Parameters<typeof GET>[0]);
		const body = await response.text();

		expect(response.status).toBe(400);
		expect(body).toBe('Type invalide');
		expect(writeRecordsMock).not.toHaveBeenCalled();
	});
});
