import winston from 'winston';
import type { RequestEvent } from '@sveltejs/kit';
import DailyRotateFile from 'winston-daily-rotate-file';

const formattedLogMessage = winston.format.printf(({ level, message, timestamp }) => {
  const time = typeof timestamp === 'string' ? timestamp : '';
  return `[${time}] [${level}] ${message}`;
});

export const Logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    formattedLogMessage
  ),
  transports: [
    new DailyRotateFile({
      filename: 'logs/logger-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '30d'
    })
  ]
});

export function logWithUser(event: RequestEvent, level: 'info' | 'error' | 'warn', message: string) {
  const userId = event.locals.user?.id;
  const userInfo = userId ? ` [user:${userId}]` : ' [user:anonymous]';
  Logger[level](`${message}${userInfo}`);
}