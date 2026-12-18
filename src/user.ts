import { SuprSend } from './index';
import {
  Dictionary,
  ERROR_TYPE,
  LocationPayload,
  LocationPermission,
  RESPONSE_STATUS,
  ValidatedDataOptions,
} from './interface';
import {
  epochMs,
  getLocalStorageData,
  getResponsePayload,
  isArrayEmpty,
  isObjectEmpty,
  setLocalStorageData,
  uuid,
} from './utils';
import Preferences from './preferences';

const DEVICE_ID_KEY = 'ss_device_id';
const LOCATION_PERMISSIONS: LocationPermission[] = [
  'always',
  'while_using',
  'granted',
  'denied',
  'restricted',
  'prompt',
  'unknown',
];

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export default class User {
  private config: SuprSend;
  public preferences: Preferences;

  constructor(config: SuprSend) {
    this.config = config;
    this.preferences = new Preferences(config);
  }

  private isReservedKey(key: string) {
    return key.startsWith('$') || key?.toLowerCase()?.startsWith('ss_');
  }

  private formatParamsToObj(arg1: string | Dictionary, arg2?: unknown) {
    let data: Dictionary | null = null;

    if (typeof arg1 === 'object' && arg2 === undefined) {
      data = arg1;
    } else if (typeof arg1 === 'string' && arg2 !== undefined) {
      data = { [arg1]: arg2 };
    } else {
      console.warn('[SuprSend]: Invalid input parameters');
    }

    return data;
  }

  private formatParamsToArray(arg1: string | string[]) {
    if (!arg1) return;

    return Array.isArray(arg1) ? arg1 : [arg1];
  }

  private validateObjData(data: Dictionary, options?: ValidatedDataOptions) {
    const validatedData = {};
    const allowReservedKeys = options?.allowReservedKeys || false;
    const valueType = options?.valueType || '';

    for (const key in data) {
      let value = data[key];

      if (key && value === undefined) continue;

      if (!allowReservedKeys && this.isReservedKey(key)) {
        console.warn('[SuprSend]: key cannot start with $ or ss_');
        continue;
      }

      if (valueType === 'number') {
        value = Number(value);
      } else if (valueType === 'boolean') {
        value = !!value;
      }

      validatedData[key] = value;
    }

    return validatedData;
  }

  private validateArrayData(data: string[]) {
    const validatedData: string[] = [];

    for (const item of data) {
      if (item === undefined || item === null) continue;

      if (this.isReservedKey(item)) {
        console.warn('[SuprSend]: key cannot start with $ or ss_');
        continue;
      }

      validatedData.push(String(item));
    }

    return validatedData;
  }

  private async triggerUserEvent(data: Dictionary) {
    return this.config.eventApi({
      distinct_id: this.config.distinctId,
      $insert_id: uuid(),
      $time: epochMs(),
      tenant_id: this.config.tenantId || null,
      ...data,
    });
  }

  /**
   * Used to set user properties. Keys with $ and ss_ will be removed.
   */
  async set(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data);
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $set: validatedData });
  }

  /**
   * Used to set user properties only once. Properties once set cannot be changed later.
   * Keys with $ and ss_ will be removed.
   */
  async setOnce(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data);
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $set_once: validatedData });
  }

  /**
   * Used to increment/decrement user properties whose values are numbers. To decrement use -ve values.
   * Keys with $ and ss_ will be removed.
   */
  async increment(arg1: string | Dictionary, arg2?: number) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data, { valueType: 'number' });
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $add: validatedData });
  }

  /**
   * Used to add items to list if user property is list (example: wishlist: [iphone, macbook]).
   * Keys with $ and ss_ will be removed.
   */
  async append(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data);
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $append: validatedData });
  }

  /**
   * Used to remove items from list if user property is list.
   * Keys with $ and ss_ will be removed.
   */
  async remove(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data);
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $remove: validatedData });
  }

  /**
   * Used to remove user property. Keys with $ and ss_ will be removed.
   */
  async unset(arg: string | string[]) {
    const data = this.formatParamsToArray(arg);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateArrayData(data);
    if (isArrayEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $unset: validatedData });
  }

  // this append is only used internally since it allows internal events
  private appendInternal(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data, {
      allowReservedKeys: true,
    });
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $append: validatedData });
  }

  // this remove is only used internally since it allows internal events
  private removeInternal(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data, {
      allowReservedKeys: true,
    });
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $remove: validatedData });
  }

  private setInternal(arg1: string | Dictionary, arg2?: unknown) {
    const data = this.formatParamsToObj(arg1, arg2);
    if (!data) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    const validatedData = this.validateObjData(data, {
      allowReservedKeys: true,
    });
    if (isObjectEmpty(validatedData)) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'data provided is empty',
      });
    }

    return this.triggerUserEvent({ $set: validatedData });
  }

  private validateEmail(email: string) {
    const emailRegex = /\S+@\S+\.\S+/;

    return emailRegex.test(email);
  }

  private validateMobile(mobile: string) {
    const mobileRegex = /^\+[1-9]\d{1,14}$/;

    return mobileRegex.test(mobile);
  }

  async addEmail(email: string) {
    const isValid = this.validateEmail(email);

    if (!isValid) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided email is invalid',
      });
    }

    return this.appendInternal({ $email: email });
  }

  async removeEmail(email: string) {
    const isValid = this.validateEmail(email);

    if (!isValid) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided email is invalid',
      });
    }

    return this.removeInternal({ $email: email });
  }

  /**
   * Mobile number must be as per {@link https://www.twilio.com/docs/glossary/what-e164 E.164 standard}.
   */
  async addSms(mobile: string) {
    const isValid = this.validateMobile(mobile);

    if (!isValid) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage:
          'provided mobile number is invalid, must be as per E.164 standard',
      });
    }

    return this.appendInternal({ $sms: mobile });
  }

  /**
   * Mobile number must be as per {@link https://www.twilio.com/docs/glossary/what-e164 E.164 standard}.
   */
  async removeSms(mobile: string) {
    const isValid = this.validateMobile(mobile);

    if (!isValid) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage:
          'provided mobile number is invalid, must be as per E.164 standard',
      });
    }

    return this.removeInternal({ $sms: mobile });
  }

  /**
   * Mobile number must be as per {@link https://www.twilio.com/docs/glossary/what-e164 E.164 standard}.
   */
  async addWhatsapp(mobile: string) {
    const isValid = this.validateMobile(mobile);

    if (!isValid) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage:
          'provided mobile number is invalid, must be as per E.164 standard',
      });
    }

    return this.appendInternal({ $whatsapp: mobile });
  }

  /**
   * Mobile number must be as per {@link https://www.twilio.com/docs/glossary/what-e164 E.164 standard}.
   */
  async removeWhatsapp(mobile: string) {
    const isValid = this.validateMobile(mobile);

    if (!isValid) {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage:
          'provided mobile number is invalid, must be as per E.164 standard',
      });
    }

    return this.removeInternal({ $whatsapp: mobile });
  }

  private getDeviceId(): string {
    let deviceId = getLocalStorageData(DEVICE_ID_KEY);

    if (!deviceId) {
      deviceId = uuid();
      setLocalStorageData(DEVICE_ID_KEY, deviceId);
    }

    return deviceId;
  }

  async addWebPush(push: PushSubscription) {
    if (typeof push !== 'object') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage:
          'provided push subscription is invalid, must be an object',
      });
    }

    const deviceId: string = this.getDeviceId();

    return this.appendInternal({
      $webpush: push,
      $id_provider: 'vapid',
      $device_id: deviceId,
    });
  }

  async removeWebPush(push: PushSubscription) {
    if (typeof push !== 'object') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage:
          'provided push subscription is invalid, must be an object',
      });
    }

    const deviceId: string = this.getDeviceId();

    return this.removeInternal({
      $webpush: push,
      $id_provider: 'vapid',
      $device_id: deviceId,
    });
  }

  async addSlack(data: Dictionary) {
    if (typeof data !== 'object') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided slack data is invalid, must be an object',
      });
    }

    return this.appendInternal({ $slack: data });
  }

  async removeSlack(data: Dictionary) {
    if (typeof data !== 'object') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided slack data is invalid, must be an object',
      });
    }

    return this.removeInternal({ $slack: data });
  }

  async addMSTeams(data: Dictionary) {
    if (typeof data !== 'object') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided ms_teams data is invalid, must be object',
      });
    }

    return this.appendInternal({ $ms_teams: data });
  }

  async removeMSTeams(data: Dictionary) {
    if (typeof data !== 'object') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided ms_teams data is invalid, must be object',
      });
    }

    return this.removeInternal({ $ms_teams: data });
  }

  /**
   * language passed should be 2-letter language code in {@link https://gist.github.com/jrnk/8eb57b065ea0b098d571 ISO 639-1 Alpha-2 format}.
   * e.g. en (for English), es (for Spanish), fr (for French) etc.
   */
  async setPreferredLanguage(language: string) {
    if (typeof language !== 'string') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided language is invalid, must be string',
      });
    }

    return this.setInternal({ $preferred_language: language });
  }

  /**
   * Timezone passed should be in {@link https://timeapi.io/documentation/iana-timezones IANA timezone format}.
   */
  async setTimezone(timezone: string) {
    if (typeof timezone !== 'string') {
      return getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage: 'provided timezone is invalid, must be string',
      });
    }

    return this.setInternal({ $timezone: timezone });
  }

  /**
   * Sends the user's location for the active tenant (or `default` tenant if none is set).
   * lat must be between -90 and 90, lng between -180 and 180 and accuracy_m (in meters) must be >= 0.
   * recorded_at is an ISO 8601 date string and defaults to the current time.
   * permission is optional and must be one of 'always', 'while_using', 'granted', 'denied', 'restricted', 'prompt' or 'unknown'.
   */
  async setLocation(location: LocationPayload) {
    const validationError = (errorMessage: string) =>
      getResponsePayload({
        status: RESPONSE_STATUS.ERROR,
        errorType: ERROR_TYPE.VALIDATION_ERROR,
        errorMessage,
      });

    if (!location || typeof location !== 'object') {
      return validationError('provided location is invalid, must be an object');
    }

    const { lat, lng, accuracy_m, recorded_at, permission } = location;

    if (!isFiniteNumber(lat) || lat < -90 || lat > 90) {
      return validationError('lat must be a number between -90 and 90');
    }

    if (!isFiniteNumber(lng) || lng < -180 || lng > 180) {
      return validationError('lng must be a number between -180 and 180');
    }

    if (!isFiniteNumber(accuracy_m) || accuracy_m < 0) {
      return validationError(
        'accuracy_m must be a number greater than or equal to 0'
      );
    }

    let recordedAt: string;
    if (recorded_at === undefined) {
      recordedAt = new Date().toISOString();
    } else if (
      typeof recorded_at === 'string' &&
      !isNaN(Date.parse(recorded_at))
    ) {
      recordedAt = new Date(recorded_at).toISOString();
    } else {
      return validationError(
        'recorded_at must be a valid ISO 8601 date string'
      );
    }

    if (
      permission !== undefined &&
      !LOCATION_PERMISSIONS.includes(permission)
    ) {
      return validationError(
        "permission must be one of 'always', 'while_using', 'granted', 'denied', 'restricted', 'prompt' or 'unknown'"
      );
    }

    const payload: Dictionary = {
      lat,
      lng,
      accuracy_m,
      recorded_at: recordedAt,
      device_id: this.getDeviceId(),
      $insert_id: uuid(),
      $time: epochMs(),
    };

    if (permission !== undefined) {
      payload.permission = permission;
    }

    const distinctId = encodeURIComponent(String(this.config.distinctId));
    // tenant_id goes in the query string, and only when a tenant is set
    const tenantId = this.config.tenantId;
    const query = tenantId ? `?tenant_id=${encodeURIComponent(tenantId)}` : '';

    return this.config.client().request({
      type: 'post',
      url: `${this.config.host}/v1/user/${distinctId}/location${query}`,
      payload,
    });
  }
}
