/**
 * Константы окружения и сборки, не зависящие от жизненного цикла amoCRM
 * (план §4.1, §4.2).
 */

export const WIDGET_CODE = 'demo-widget';

export const RESOURCE_PATH = `/widgets/${WIDGET_CODE}`;

export const STYLE_URL = `${RESOURCE_PATH}/style.css`;

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

export const APP_NAME = 'Demo Widget';
