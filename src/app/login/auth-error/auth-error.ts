import { AuthError } from '@supabase/supabase-js';

const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: 'Неверный email или пароль',
  user_already_exists: 'Этот email уже зарегистрирован',
  email_exists: 'Этот email уже зарегистрирован',
  weak_password: 'Слишком простой пароль',
  over_request_rate_limit: 'Слишком много попыток. Попробуйте позже',
  signup_disabled: 'Регистрация временно отключена',
};

export function translateAuthError(error: AuthError): string {
  if (error.code && AUTH_ERRORS[error.code]) {
    return AUTH_ERRORS[error.code];
  }
  if (/already registered/i.test(error.message)) {
    return AUTH_ERRORS['user_already_exists'];
  }
  if (/invalid login credentials/i.test(error.message)) {
    return AUTH_ERRORS['invalid_credentials'];
  }
  return 'Не удалось выполнить запрос. Попробуйте ещё раз';
}
