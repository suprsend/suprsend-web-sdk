export type Dictionary = Record<string, unknown>;

export interface AppInfo {
  name?: string;
  version?: string;
}

export interface ClientUserAgentConfig {
  sdk?: string;
  sdk_version?: string;
  lang?: string;
  platform?: string;
  environment?: string;
  os?: string;
  os_version?: string;
  app_info?: AppInfo;
  browser?: string;
  browser_version?: string;
  device_model?: string;
}

export interface SuprSendOptions {
  host?: string;
  vapidKey?: string;
  swFileName?: string;
  appInfo?: AppInfo;
  clientUserAgent?: ClientUserAgentConfig;
}

export type RefreshTokenCallback = (
  oldUserToken: string,
  tokenPayload: Dictionary
) => Promise<string>;

export interface AuthenticateOptions {
  refreshUserToken?: RefreshTokenCallback;
  createUser?: boolean;
  tenantId?: string;
}

export interface TrackOptions {
  tenantId?: string;
}

export type PushTokenAction = 'none' | 'copy' | 'move';

export interface ChangeTenantOptions {
  pushTokenAction?: PushTokenAction;
}

export type LocationPermission =
  | 'always'
  | 'while_using'
  | 'granted'
  | 'denied'
  | 'restricted'
  | 'prompt'
  | 'unknown';

export interface LocationPayload {
  lat: number;
  lng: number;
  accuracy_m: number;
  recorded_at?: string;
  permission?: LocationPermission;
}

export interface ResponseOptions {
  status: RESPONSE_STATUS.ERROR | RESPONSE_STATUS.SUCCESS;
  statusCode?: number;
  // eslint-disable-next-line
  body?: any;
  errorMessage?: string;
  errorType?: string;
}

interface IError {
  type?: string;
  message?: string;
}

export interface ApiResponse {
  status: RESPONSE_STATUS.ERROR | RESPONSE_STATUS.SUCCESS;
  statusCode?: number;
  error?: IError;
  // eslint-disable-next-line
  body?: any;
}

export enum PreferenceOptions {
  OPT_IN = 'opt_in',
  OPT_OUT = 'opt_out',
}

export enum ChannelLevelPreferenceOptions {
  ALL = 'all',
  REQUIRED = 'required',
}

export interface CategoryChannel {
  channel: string;
  preference: PreferenceOptions;
  is_editable: boolean;
}

export interface Category {
  name: string;
  category: string;
  description?: string | null;
  preference: PreferenceOptions;
  is_editable: boolean;
  channels?: CategoryChannel[] | null;
  digest_schedule?: CategoryDigestSchedule | null;
  properties?: CategoryProperties | null;
}

export interface CategoryDigestSchedule {
  id: string;
  label: string;
  frequency: FrequencyEnum;
  interval: number;
  weekdays?: IWeekDays;
  monthdays?: IMonthDays;
  time?: ITime;
  dtstart?: IDateStart;
  is_default: boolean;
  is_user_selected: boolean;
}

export interface IDateStart {
  edit_policy?: EditPolicy;
  default_value: string;
  value?: string;
}

export interface ITime {
  edit_policy?: EditPolicy;
  default_value: string;
  value?: string;
}

export interface IMonthDays {
  edit_policy?: EditPolicy;
  default_value: MonthDays[];
  value?: MonthDays[];
}

export interface IWeekDays {
  edit_policy?: EditPolicy;
  default_value: WeekDaysEnum[];
  value?: WeekDaysEnum[];
}

export enum FrequencyEnum {
  INSTANTLY = 'instantly',
  MINUTELY = 'minutely',
  HOURLY = 'hourly',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  WEEKLY_MO2FR = 'weekly_mo2fr',
  MONTHLY = 'monthly',
}

export interface CategoryProperties extends UpdateCategoryPropertyPayload {
  label: string;
  edit_policy: EditPolicy;
  is_optional: boolean;
  is_overridden: boolean;
  value_type: PropertyValueTypeEnum;
  dynamic_choices_key?: string;
  default_value: string | number | string[];
  choices?: ChoiceItem[];
}

export enum PropertyValueTypeEnum {
  INTEGER = 'integer',
  STRING = 'string',
  STRING_CHOICE = 'string_choice',
  LIST_CHOICE = 'list_choice',
  STRING_DYNAMIC = 'string_dynamic',
  LIST_DYNAMIC = 'list_dynamic',
}

export enum EditPolicy {
  LOCKED = 'locked',
  EDITABLE = 'editable',
}

export interface ChoiceItem {
  label: string;
  // eslint-disable-next-line
  value: any;
}

export interface UpdateCategoryDigestSchedulePayload {
  id: string;
  time?: string;
  dtstart?: string;
  weekdays?: WeekDaysEnum[];
  monthdays?: MonthDays[];
}

export interface UpdateCategoryPropertyPayload {
  key: string;
  value: string | number | string[];
}

export interface MonthDays {
  pos: number;
  day?: WeekDaysEnum[];
}

export enum WeekDaysEnum {
  SUNDAY = 'su',
  MONDAY = 'mo',
  TUESDAY = 'tu',
  WEDNESDAY = 'we',
  THURSDAY = 'th',
  FRIDAY = 'fr',
  SATURDAY = 'sa',
}

export interface Section {
  name?: string | null;
  description?: string | null;
  subcategories?: Category[] | null;
}

export interface ChannelPreference {
  channel: string;
  is_restricted: boolean;
}

export interface PreferenceData {
  sections?: Section[] | null;
  channel_preferences?: ChannelPreference[] | null;
}

export interface PreferenceApiResponse extends ApiResponse {
  body: PreferenceData;
}

// eslint-disable-next-line
export type EmitterEvents = {
  preferences_updated: PreferenceApiResponse;
  preferences_error: ApiResponse;
};

// eslint-disable-next-line
export type InboxEmitterEvents = {
  'feed.new_notification': IRemoteNotification;
  'feed.store_update': IFeedData;
  'feed.reachability_change': IFeedReachability;
  '*': undefined;
};

export interface HandleRequest {
  type: 'get' | 'post' | 'patch';
  url: string;
  payload?: Dictionary;
  signal?: AbortSignal;
}

export interface ValidatedDataOptions {
  allowReservedKeys?: boolean;
  valueType?: string;
}

export enum ERROR_TYPE {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  UNSUPPORTED_ACTION = 'UNSUPPORTED_ACTION',
  NOT_FOUND = 'NOT_FOUND',
}

export enum RESPONSE_STATUS {
  SUCCESS = 'success',
  ERROR = 'error',
}

export interface IStore {
  storeId: string;
  label: string;
  query?: {
    tags?: string | string[];
    categories?: string | string[];
    read?: boolean;
    archived?: boolean;
  };
}

export enum ApiResponseStatus {
  INITIAL = 'INITIAL', //  Before any request is made (or after a reset).
  LOADING = 'LOADING', // The initial API call is in progress
  SUCCESS = 'SUCCESS', // The API call was successful, and data has been received
  ERROR = 'ERROR', // The API call failed (network issue, server issue, etc.)
  FETCHING_MORE = 'FETCHING_MORE', //  The API call is fetching additional data (for pagination or infinite scroll)
}

export interface IActionObject {
  name: string;
  url: string;
  open_in_new_tab?: boolean;
}

export interface IAvatarObject {
  action_url?: string;
  avatar_url: string;
}

export interface ISubTextObject {
  action_url?: string;
  text: string;
}

export interface IRemoteNotificationMessage {
  header?: string;
  schema: string;
  text: string;
  url?: string;
  open_in_new_tab?: boolean;
  extra_data?: string;
  actions?: IActionObject[];
  avatar?: IAvatarObject;
  subtext?: ISubTextObject;
}

export interface IRemoteNotification {
  n_id: string;
  n_category: string;
  created_on: number;
  seen_on?: number;
  read_on?: number | null;
  interacted_on?: number;
  archived?: boolean;
  tags?: string[];
  expiry?: number;
  is_expiry_visible: boolean;
  is_pinned: boolean;
  can_user_unpin?: boolean;
  message: IRemoteNotificationMessage;
}

export interface IFeedOptions {
  tenantId?: string;
  pageSize?: number;
  stores?: IStore[] | null;
  host?: { socketHost?: string; apiHost?: string };
  reachability?: boolean;
  disconnectWhenHidden?: boolean;
}

export enum ReachabilityStatus {
  UNKNOWN = 'UNKNOWN',
  ONLINE = 'ONLINE',
  CONNECTING = 'CONNECTING',
  DEGRADED = 'DEGRADED',
  AUTH_ERROR = 'AUTH_ERROR',
  OFFLINE = 'OFFLINE',
}

export enum ChannelStatus {
  UNKNOWN = 'UNKNOWN',
  CONNECTING = 'CONNECTING',
  UP = 'UP',
  DOWN = 'DOWN',
}

export interface IFeedReachability {
  status: ReachabilityStatus;
  socket: {
    status: ChannelStatus;
    lastConnectedAt?: number;
    lastDisconnectedAt?: number;
    disconnectReason?: string;
    reconnectAttempts?: number;
  };
  api: {
    status: ChannelStatus;
    lastSuccessAt?: number;
    lastFailureAt?: number;
    authError?: boolean;
  };
  lastChangedAt: number;
}

export interface IFeedSocketError {
  message: string;
}

export interface IFeedApiError {
  status_code: number | null;
  message: string;
}

export interface INotificationStore {
  notifications: IRemoteNotification[];
  store: IStore;
  pageInfo: {
    total: number;
    hasMore: boolean;
    pageSize: number;
  };
  meta: Record<string, number>;
  apiStatus: ApiResponseStatus;
  isFirstFetch: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IFeedData extends Omit<
  INotificationStore,
  '_firstFetchedTimeStamp'
> {}

export interface IInboxFetchOptions {
  pageSize?: number;
}

export interface IPreferenceConfig {
  tenantId?: string;
  showOptOutChannels?: boolean;
  tags?: string | Dictionary;
  locale?: string;
}
