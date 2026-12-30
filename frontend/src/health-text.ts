/** Controlled diagnostic labels; no backend exception text is rendered. */
const en = {
  title: "Diagnostics",
  intro:
    "Local history of commands and integration failures. A confirmed command means the firmware reported the requested state, not independent physical proof.",
  errors: "Recorded issues",
  confirmed: "Firmware confirmed",
  unavailable_safes: "Unavailable safes",
  all_safes: "All safes",
  issues: "Issues only",
  all: "All records",
  empty: "No matching records since this version was installed.",
  failed: "Failed",
  cancelled: "Cancelled",
  no_data: "Could not load diagnostics. Refresh to try again.",
  retention:
    "Retained locally: up to 100 motor records and 100 other issue groups per safe, for up to 30 days. Repeated system failures within five minutes are grouped. No PINs, keys, usernames or raw error messages.",
  record_count: "{count} occurrences",
  duration: "Duration",
  expected: "Requested",
  reported: "Reported",
  cause: "Cause",
  protocol_code: "Protocol code",
  phases: {
    connect: "Connect",
    send: "Command",
    verify: "Verify bolt state",
    authorize: "Authorize",
    disconnect: "Disconnect",
  },
  operations: {
    lock: "Lock",
    unlock: "Unlock",
    refresh: "Refresh safe",
    read_auto_lock: "Read auto-lock",
    set_auto_lock: "Set auto-lock",
    read_sound: "Read sound",
    set_sound: "Set sound",
    set_volume: "Set volume",
    sync_clock: "Sync clock",
    read_features: "Read features",
    read_properties: "Read properties",
    read_fingerprints: "Read fingerprints",
    read_passcodes: "Read passcodes",
    sync_log: "Sync activity log",
    add_passcode: "Add passcode",
    delete_passcode: "Delete passcode",
    clear_passcodes: "Clear passcodes",
    disconnect: "Disconnect",
    access: "Access check",
  },
  reasons: {
    device_not_found: [
      "No connectable Bluetooth route",
      "Check power, battery and the Connectivity tab.",
    ],
    key_rejected: [
      "Bluetooth key rejected",
      "Review the reauthentication request in Home Assistant.",
    ],
    state_unconfirmed: ["Bolt state unconfirmed", "Check the physical safe before trying again."],
    state_mismatch: [
      "Reported bolt state differs from request",
      "Check the physical safe and its mechanism before trying again.",
    ],
    timeout: [
      "Bluetooth reply timed out",
      "Check signal, proxy availability and free connection slots. If a motor command was sent, check the safe physically.",
    ],
    link_lost: [
      "Bluetooth link lost",
      "Check connectivity. If a motor command was sent, verify the physical bolt before trying again.",
    ],
    bluetooth_error: [
      "Bluetooth transport failure",
      "Check adapters, signal and connection slots. Verify any attempted motor action physically.",
    ],
    lock_rejected: [
      "Safe rejected the command",
      "Check the protocol code and safe firmware. Do not assume the operation succeeded.",
    ],
    protocol_error: [
      "BLE protocol failure",
      "Check the safe and capture a sanitized diagnostic report if it repeats.",
    ],
    unsupported_feature: [
      "Feature not supported",
      "This firmware may not support the requested setting.",
    ],
    storage_full: [
      "Credential storage full",
      "Review existing credential slots without sharing their values.",
    ],
    credential_exists: ["Credential already exists", "Check existing credential slots."],
    credential_not_found: ["Credential not present", "Refresh the credential list."],
    cancelled: [
      "Operation cancelled",
      "If the command was sent, inspect the physical safe before retrying.",
    ],
    access_denied: ["Access denied", "Review the safe's user assignments."],
    unexpected_error: [
      "Unexpected integration error",
      "Check the HA system log and report the issue without credentials.",
    ],
  },
};
const ru: typeof en = {
  title: "Диагностика",
  intro:
    "Локальная история команд и сбоев интеграции. Подтверждение означает, что прошивка сообщила ожидаемое состояние, а не независимую физическую проверку.",
  errors: "Зарегистрированные сбои",
  confirmed: "Подтверждено прошивкой",
  unavailable_safes: "Недоступные сейфы",
  all_safes: "Все сейфы",
  issues: "Только сбои",
  all: "Все записи",
  empty: "Нет подходящих записей с момента установки этой версии.",
  failed: "Ошибка",
  cancelled: "Отменено",
  no_data: "Не удалось получить диагностику. Попробуйте обновить.",
  retention:
    "Хранится локально: до 100 команд замка и 100 групп прочих сбоев на сейф, не более 30 дней. Повторяющиеся системные сбои за пять минут группируются. Без PIN-кодов, ключей, имён пользователей и исходного текста ошибок.",
  record_count: "Повторов: {count}",
  duration: "Длительность",
  expected: "Запрошено",
  reported: "Сообщено",
  cause: "Причина",
  protocol_code: "Код протокола",
  phases: {
    connect: "Соединение",
    send: "Команда",
    verify: "Проверка ригеля",
    authorize: "Проверка доступа",
    disconnect: "Отключение",
  },
  operations: {
    lock: "Закрытие",
    unlock: "Открытие",
    refresh: "Обновление сейфа",
    read_auto_lock: "Чтение автозакрытия",
    set_auto_lock: "Настройка автозакрытия",
    read_sound: "Чтение звука",
    set_sound: "Настройка звука",
    set_volume: "Настройка громкости",
    sync_clock: "Синхронизация часов",
    read_features: "Чтение функций",
    read_properties: "Чтение свойств",
    read_fingerprints: "Чтение отпечатков",
    read_passcodes: "Чтение PIN-кодов",
    sync_log: "Синхронизация истории",
    add_passcode: "Добавление PIN-кода",
    delete_passcode: "Удаление PIN-кода",
    clear_passcodes: "Очистка PIN-кодов",
    disconnect: "Отключение",
    access: "Проверка доступа",
  },
  reasons: {
    device_not_found: [
      "Нет Bluetooth-маршрута",
      "Проверьте питание, батарею и вкладку Подключения.",
    ],
    key_rejected: [
      "Bluetooth-ключ отклонён",
      "Проверьте запрос повторной авторизации в Home Assistant.",
    ],
    state_unconfirmed: [
      "Состояние ригеля не подтверждено",
      "Проверьте сейф физически, прежде чем повторять команду.",
    ],
    state_mismatch: [
      "Состояние ригеля отличается от запрошенного",
      "Проверьте физический сейф и механизм, прежде чем повторять команду.",
    ],
    timeout: [
      "Истекло время ожидания ответа",
      "Проверьте сигнал, прокси и свободные слоты. Если была отправлена команда мотору, проверьте сейф физически.",
    ],
    link_lost: [
      "Bluetooth-соединение потеряно",
      "Проверьте подключение. Если команда была отправлена, проверьте физический ригель.",
    ],
    bluetooth_error: [
      "Ошибка Bluetooth-соединения",
      "Проверьте адаптеры, сигнал и слоты. Проверьте физический результат команды.",
    ],
    lock_rejected: [
      "Сейф отклонил команду",
      "Проверьте код протокола и прошивку. Не считайте операцию успешной.",
    ],
    protocol_error: [
      "Ошибка BLE-протокола",
      "Проверьте сейф; при повторении соберите обезличенную диагностику.",
    ],
    unsupported_feature: [
      "Функция не поддерживается",
      "Возможно, прошивка не поддерживает эту настройку.",
    ],
    storage_full: [
      "Хранилище ключей заполнено",
      "Проверьте доступные слоты, не раскрывая значения кодов.",
    ],
    credential_exists: ["Ключ уже существует", "Проверьте существующие слоты."],
    credential_not_found: ["Ключ не найден", "Обновите список ключей."],
    cancelled: ["Операция отменена", "Если команда была отправлена, проверьте сейф физически."],
    access_denied: ["Доступ запрещён", "Проверьте назначение пользователей для сейфа."],
    unexpected_error: [
      "Неожиданная ошибка интеграции",
      "Проверьте системный журнал HA и сообщите об ошибке без ключей.",
    ],
  },
};

export function healthText(language: string) {
  return language.split("-")[0] === "ru" ? ru : en;
}
