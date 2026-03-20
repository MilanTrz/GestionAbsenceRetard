import mysql from 'mysql2/promise';
import { env } from '$env/dynamic/private';

const toInt = (value: string | undefined, fallback: number): number => {
	const parsed = Number.parseInt(value ?? '', 10);
	return Number.isFinite(parsed) ? parsed : fallback;
};

const dbConfig = {
	host: env.MYSQL_HOST || '127.0.0.1',
	port: toInt(env.MYSQL_PORT, 3306),
	user: env.MYSQL_USER || 'root',
	password: env.MYSQL_PASSWORD || '',
	database: env.MYSQL_DATABASE || 'nexus'
} as const;

const pool = mysql.createPool({
	...dbConfig,
	connectionLimit: 10,
});

export default pool;
