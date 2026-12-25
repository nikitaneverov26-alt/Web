import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export function invalidDataError(): FetchBaseQueryError {
  return {
    status: 'CUSTOM_ERROR',
    error: 'Сервер вернул данные неверного формата. Проверьте записи в db.json и повторите запрос.',
  };
}

export function errorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return fallback;
  }

  switch (error.status) {
    case 'FETCH_ERROR':
      return 'Сервер недоступен. Проверьте соединение и повторите запрос.';
    case 'TIMEOUT_ERROR':
      return 'Сервер не ответил вовремя. Повторите запрос.';
    case 'PARSING_ERROR':
      return 'Сервер вернул ответ, который не удалось прочитать.';
    case 'CUSTOM_ERROR':
      return 'error' in error && typeof error.error === 'string' ? error.error : fallback;
    case 404:
      return 'Запись не найдена. Возможно, она была удалена.';
    default:
      return fallback;
  }
}
