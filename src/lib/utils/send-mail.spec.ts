import { describe, expect, it, vi } from 'vitest';

describe('sendMail', () => {
	it('throws when MAIL_HOST or MAIL_PORT is missing', async () => {
		vi.resetModules();
		vi.doMock('$env/dynamic/private', () => ({ env: {} }));
		vi.doMock('nodemailer', () => ({
			default: {
				createTransport: vi.fn()
			}
		}));

		const { sendMail } = await import('./send-mail');

		await expect(
			sendMail({ toEmail: 'to@example.test', subject: 'Hi', text: 'Hello' })
		).rejects.toThrow('Missing MAIL_HOST or MAIL_PORT configuration');
	});

	it('sends escaped html content', async () => {
		const sendMailMock = vi.fn().mockResolvedValue(undefined);
		const createTransportMock = vi.fn(() => ({ sendMail: sendMailMock }));

		vi.resetModules();
		vi.doMock('$env/dynamic/private', () => ({
			env: { MAIL_HOST: 'smtp.example.test', MAIL_PORT: '25' }
		}));
		vi.doMock('nodemailer', () => ({
			default: {
				createTransport: createTransportMock
			}
		}));

		const { sendMail, MAIL_FROM_EMAIL, MAIL_FROM_NAME } = await import('./send-mail');

		await sendMail({
			toEmail: 'to@example.test',
			subject: 'Hi',
			text: 'Hello <b>world</b>'
		});

		expect(createTransportMock).toHaveBeenCalledWith({
			host: 'smtp.example.test',
			port: 25,
			secure: false,
			connectionTimeout: 10_000,
			greetingTimeout: 10_000,
			socketTimeout: 20_000,
			tls: { rejectUnauthorized: false }
		});

		expect(sendMailMock).toHaveBeenCalledWith({
			from: { name: MAIL_FROM_NAME, address: MAIL_FROM_EMAIL },
			to: 'to@example.test',
			subject: 'Hi',
			text: 'Hello <b>world</b>',
			html: '<p>Hello &lt;b&gt;world&lt;/b&gt;</p>'
		});
	});
});
