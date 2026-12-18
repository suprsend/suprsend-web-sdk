# Changelog

## 5.6.0

### Added

- `suprSendClient.user.setLocation({ lat, lng, accuracy_m, recorded_at?, permission? })` sends the user's location for the active tenant (or the `default` tenant if none is set). `recorded_at` defaults to the current time, and `permission` can be `always`, `while_using`, `denied`, `restricted`, `prompt` or `unknown`. Invalid values return a `VALIDATION_ERROR` response without making a request. The `LocationPayload` and `LocationPermission` types are exported. [Read more](docs/events-and-user-methods.md#set-location).

[5.6.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v5.5.0...v5.6.0

## 5.5.0

### Added

- `feedClient.markAllAsArchived()` archives all of the user's notifications in the current tenant, across every store. Archiving runs in the background and can't be undone. The feed refreshes automatically once it completes.

[5.5.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v5.4.0...v5.5.0

## 5.4.0

### Added

- `disconnectWhenHidden` option in `feeds.initialize()` (default `true`): disconnects the feed socket after the tab is hidden for 1 minute, and reconnects and refreshes the feed when the tab is visible again. Pass `false` to keep the socket always connected.

### Fixed

- The feed socket now reconnects when the tab becomes visible if the server had closed it (e.g. too many tabs open).

[5.4.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v5.3.0...v5.4.0

## 5.3.0

### Added

- Opt-in feed reachability tracking via `reachability: true` in `feeds.initialize()`. Reports whether the browser has internet, whether the user is live on the feed socket and whether the client can reach the feed notifications API, as a combined `ONLINE | CONNECTING | DEGRADED | AUTH_ERROR | OFFLINE | UNKNOWN` status.
- New `feed.reachability_change` emitter event, fired only when the status, one of the two channels changes. The current value is also readable at any time via `feedClient.reachability`, which is `undefined` when not opted in.

### Changed

- The feed socket now acknowledges each new notification back to SuprSend, including whether its details loaded, to help diagnose delivery issues.

### Notes

- Reachability is off by default, so nothing changes for existing integrations.

[5.3.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v5.2.0...v5.3.0

## 5.2.0

### Added

- `changeTenant()` now accepts an options object with `pushTokenAction` (`'none' | 'copy' | 'move'`, defaults to `'none'`). `copy` attaches the existing webpush subscription to the new tenant while keeping it on the current tenant. `move` detaches it from the current tenant and attaches it to the new tenant. If attaching to the new tenant fails, the active tenant is restored and the error is returned. If the device has no push subscription, the tenant switch still succeeds.

### Changed

- `changeTenant()` is now async and returns `Promise<ApiResponse>` instead of `ApiResponse`. Await it if you rely on the response.

### Notes

- With the default `pushTokenAction: 'none'`, `changeTenant()` behaves as before and the webpush subscription stays attached to the previous tenant.

[5.2.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v5.1.0...v5.2.0

## 5.1.0

### Changed

- `userToken` is now refreshed on-demand before each api call (when expired or within 30 seconds of expiry) instead of via a background timer, so refreshes aren't missed in inactive or throttled tabs. Concurrent calls share a single refresh.
- The in-app feed socket reuses the same refresh flow on connection errors and reconnects with the refreshed token.
- Token refresh failures now log a warning instead of failing silently.

### Notes

- No integration changes are needed.

[5.1.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v5.0.0...v5.1.0

## 5.0.0

### Added

- Tenant scoping support for multi-tenant workspaces:
  - Once a tenant is set, all SDK calls (events, preferences, feed) are scoped to the active tenant. No changes are needed if your workspace doesn't use multiple tenants.
  - `identify()` now accepts a `tenantId` option that sets the active tenant for the session. Its value must match `scope.tenant_id` in the `userToken` payload, else it raises a scoping error.
  - New `changeTenant(tenantId)` method to switch the active tenant of an identified user without resetting the session. Meant for user tokens that scope multiple tenants (`scope.tenant_id` as an array).
  - `track()` now accepts an options object with `tenantId` to attribute a single event to a tenant. This does not change the active tenant of the session.

### Notes

- Already running feed instances and previously fetched preferences keep the tenant they were initialized with when `changeTenant()` is called. Re-initialize the feed and call `getPreferences()` again to load data for the new tenant.

[5.0.0]: https://github.com/suprsend/suprsend-web-sdk/compare/v4.4.0...v5.0.0
