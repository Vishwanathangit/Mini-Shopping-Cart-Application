import axios from 'axios';
import {
  ERROR_CODES,
  ERROR_MESSAGES,
  type ErrorCode,
} from '@/constants/error-codes';
import type { ApiErrorDetail, ApiErrorResponse } from '@/types/api.types';

export interface ParsedAppError {
  code: ErrorCode;
  status?: number;
  message: string;
  fieldErrors: Record<string, string>;
}

function mapStatusToErrorCode(status: number, message: string): ErrorCode {
  if (message.toLowerCase().includes('stock')) {
    return ERROR_CODES.OUT_OF_STOCK;
  }

  switch (status) {
    case 400:
      return ERROR_CODES.VALIDATION_ERROR;
    case 401:
      return ERROR_CODES.UNAUTHORIZED;
    case 403:
      return ERROR_CODES.FORBIDDEN;
    case 404:
      return ERROR_CODES.NOT_FOUND;
    case 409:
      return ERROR_CODES.CONFLICT;
    default:
      return status >= 500
        ? ERROR_CODES.SERVER_ERROR
        : ERROR_CODES.UNKNOWN_ERROR;
  }
}

function extractFieldErrors(errors?: ApiErrorDetail[]): Record<string, string> {
  if (!errors || errors.length === 0) {
    return {};
  }

  return errors.reduce<Record<string, string>>((acc, item) => {
    if (item.field && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
}

export function parseApiError(error: unknown): ParsedAppError {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) {
      return {
        code: ERROR_CODES.NETWORK_ERROR,
        message: ERROR_MESSAGES.NETWORK_ERROR,
        fieldErrors: {},
      };
    }

    const { status, data } = error.response;
    const rawMessage = data?.message ?? '';
    const code = mapStatusToErrorCode(status, rawMessage);
    const fieldErrors = extractFieldErrors(data?.errors);

    const safeMessage =
      status >= 500
        ? ERROR_MESSAGES.SERVER_ERROR
        : rawMessage || ERROR_MESSAGES[code];

    return {
      code,
      status,
      message: safeMessage,
      fieldErrors,
    };
  }

  if (error instanceof Error) {
    return {
      code: ERROR_CODES.UNKNOWN_ERROR,
      message: error.message || ERROR_MESSAGES.UNKNOWN_ERROR,
      fieldErrors: {},
    };
  }

  return {
    code: ERROR_CODES.UNKNOWN_ERROR,
    message: ERROR_MESSAGES.UNKNOWN_ERROR,
    fieldErrors: {},
  };
}
