# Changelog

## 0.2.0

API coverage went from 118 to 177 of the 226 endpoints in scope (52% → 78%),
and the trigger now matches `supportedEventTypes` exactly.

### Fixed

- **Send Template, Send Buttons and Send List showed no input on node version 2.**
  The three "specify mode" selectors gated their inputs with
  `hide: { '@version': [2], … }`, but n8n ORs the keys of `hide` — listing
  `@version` there hid every input on v2 regardless of the selected mode. Send
  Template offered a selector with nothing to select into, and the buttons and
  list visual editors never appeared. All five inputs are now gated on the mode
  alone.
- **Reply To Participant and Reply To Message ID must travel together.** The API
  rejects a quote carrying only one half (`missing StanzaID in ContextInfo`).
  The node let either be set alone and only failed at request time; it now fails
  up front with a legible message. The field description also claimed the
  participant was only needed in groups — it is required for every quote.
- **Media slots in the template variable picker read `HEADER · slot_1 · image`.**
  `slot_N` is an internal key that was leaking into the label while the actual
  format was dropped as redundant. Now reads `HEADER · IMAGE`.
- **`group/create` never sent `joinApprovalRequired`**, which the API accepts.
- **Drift checker missed events whose names are not bare words.** The trigger
  event regex was `[A-Za-z]+`, so `call.ringing` and `WAHA_MEGA` were reported
  as missing while present in the list.

### Added

- **Chat** — 29 operations: stored history (conversations, messages, search,
  export, per-message media), local labels and native WhatsApp labels on chats
  and messages, forward, star, mark unread, pin message, list reply, sticker
  library, and Cloud API template create/update/delete.
- **Newsletter** — create, update, delete, mute, get info (by JID or invite
  link), get messages with view and reaction counts, send audio, send sticker.
- **Group** — set join approval, list join requests, approve/reject them.
- **User** — block, unblock, get contact, set profile avatar.
- **Folder** — update metadata.
- **Paid Traffic** — contacts, funnel get/save, tracking events, campaign
  CRUD, and per-lead get, journey, conversion history, user data cache,
  resolve LID and manual webhook, plus conversion connection test.
- **Trigger** — 21 events: call lifecycle (`CallPreAccept`, `CallReject`,
  `CallTransport`, `UnknownCallEvent`, `call.ringing`, `call.accepted`,
  `call.ended`), WABA (`WABAMessage`, `WABAStatus`, `WABAAll`), passkey pairing,
  stream state (`StreamError`, `StreamReplaced`, `TemporaryBan`,
  `ClientOutdated`), `StatusMessage`, `AutomationMessageReaction`,
  `QRScannedWithoutMultidevice` and `WAHA_MEGA`.

### Changed

- **Folder → Create Instance no longer takes a raw JSON blob.** It now has
  Instance Name and Instance Token fields plus a collection for bind address,
  expiration, metadata, proxy config and S3 config. Workflows saved before this
  release keep working: the old top-level `folderInstanceData` is still read and
  merged over the fields.
- **Template variable rows only show the input the chosen slot uses.** Picking a
  text slot leaves Value; an image header leaves Media Link; a document adds
  File Name. Expressions and legacy JSON slots still show all four, since the
  type cannot be known at edit time.
- The "Specify Components" selector on Send Template is now visible on node
  version 1 as well. Execution on v1 is unchanged — it still resolves by
  precedence (JSON > variables > components) and ignores the selector.

## 0.1.0

Initial release.
