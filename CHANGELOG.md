# Changelog

## [1.6.0] - 2026-12-16

### ✨ Added

- Select text on replies: the new button next to Copy opens the whole reply as one selectable text, the same view your own messages have in their long-press menu. Quote works there too.

### 🐛 Fixed

- Selecting words in a reply stopped at the end of a paragraph or list row, so a drag couldn't reach the lines above or below. A selection now runs across paragraphs, headings and lists. It still stops at code blocks, tables and quotes; use Select text for those.

## [1.5.0] - 2026-11-23

### ✨ Added

- Scheduled tasks: send a prompt to a chat once, on set days, at an interval or on a cron line. Manage them from the new Scheduled screen in the sidebar, Schedule… in a chat's menu, or by asking in a chat. Requires OpenCode 2.4.
- A notification when a scheduled run finishes.
- Unread chats are marked in the sidebar.

### 🔄 Changed

- Updated OpenCode to 2.4.0.

## [1.4.1] - 2026-10-05

### 🐛 Fixed

- On the Usage chart, a day with very little use showed a small bar even when it was far below the top day, so it looked like real spend. Bars are now drawn to scale. A day too small to show still gives its figures when you tap it.
- The Usage chart's scale labels no longer wrap onto two lines when a value is long, such as a cost. A million tokens or more shows as 2M rather than 2.00M.

## [1.4.0] - 2026-10-03

### ✨ Added

- Quote part of a message in your next one. Select words in a reply and tap Quote in the selection toolbar, or open Select text from the long-press menu of your own message. Each quote waits above the composer with its own comment field. You can stack several quotes, and a message can go with nothing but quotes. While you type a comment, the chat highlights the words it quotes. Words quoted from a code block stay formatted as code.
- A sent message shows its quotes above what you typed. Tap one to scroll back to the words it quotes. The model and other clients get the quotes as blockquotes in the message text.

### 🔄 Changed

- The model chip stays in the composer while a reply is written. It used to hide until the reply was done.

### 🐛 Fixed

- Settings kept showing the server version from when you connected, even after the server was upgraded. It now checks the version each time Settings opens.

## [1.3.2] - 2026-10-02

### 🧩 Improved

- A reply says Sending until the server starts on it, where it used to say Thinking from the moment you sent. If the server hasn't started after 10 seconds, it says Still waiting for the server. Regenerating a reply and editing a message show the same status.
- Once the server is on a reply, it says Working, and Thinking only while the model reasons.

## [1.3.0] - 2026-10-01

### ✨ Added

- Send a message while a reply is still running. It waits under the reply and goes once the reply is done. Tap its arrow to send it sooner, as soon as the current step ends, and the reply carries on under your message. Its cross takes it back into the composer.
- Branch a chat from any reply. The branch button under a reply opens a new chat with the conversation up to that reply, and Undo takes it back for a few seconds. Branches have a branch icon in the chat lists. A branch says under its title which chat it came from, and a tap opens that chat. A branch of a temporary chat is temporary too.
- When the context ring turns amber, the chat's usage sheet offers Compact now. It replaces the conversation so far with a summary, so the model has room to keep going.
- A web search in a reply's steps lists the pages it found. Tap one to open it in your browser.

### 🧩 Improved

- You can edit any of your messages, not only the last one. Sending the edit removes the messages after it. While you edit, the message has a ring, the messages that will go are dimmed, and the bar above the composer says how many. Switch the bar from Here to New chat to send the edit to a new chat instead and leave this one as it is.
- Each chat keeps what you typed but didn't send, across chat switches and app restarts.
- A table wider than the screen scrolls sideways, and each column is as wide as its content.

### 🐛 Fixed

- Long chats showed only their newest 50 messages. They now load in full.
- The sidebar listed only the newest 100 chats. It now lists all of them.

## [1.2.1] - 2026-09-30

### 🔄 Changed

- The sidebar lists chats from the bottom up. The newest chat sits just above search and new chat, where your thumb already is, and older chats run up the screen under their date headings. Pull up from the bottom to refresh.

## [1.2.0] - 2026-09-30

### ✨ Added

- A Usage screen, opened from the new button beside the settings cog in the sidebar. It shows tokens, cost and model requests for today, the last 7 or 30 days, or all time, with a bar for each day and a list of models. Tap a total to switch what the chart and the list measure. Tap a day to read its figures. Cost appears only for models the server has a price for.
- The server stops counting a chat once it is deleted. The app now keeps what a chat used when you delete it here, temporary chats included, and adds it back to the Usage screen. Chats deleted before this version or from another client are not counted.
- A ring by the send button shows how full the model's context is. It turns amber at 80% and red at 95%. Tap it for the chat's usage, which lists the tokens in context and the tokens and cost of the whole chat.
- An info button under a finished reply opens its details: the model, how long the model wrote and how fast, the cost, and tokens by kind. A running reply shows its tokens and cost so far.
- A new chat lists your three most recent chats above the composer, so you can return to one without opening the sidebar.

### 🔄 Changed

- The sidebar, new chat and menu buttons now sit in a row under the composer and step aside while you type. Chat controls in Settings moves them back to the top.
- The top of a chat shows the chat's name instead of the model. It reads New chat in grey until the server names it. With the controls at the bottom, tap the name to rename the chat.
- The model picker moved into the composer, where a chip shows the model and its reasoning level. Reasoning levels are now a row at the bottom of the model sheet instead of a sheet of their own, and the sheet is only as tall as its lists.
- In the sidebar, search, new chat and the selection controls moved under the chat list.
- The select text view closes with a Done button at the bottom.

### 🧩 Improved

- Your message stays at the top of the screen while its reply is written, and the reply grows into the space under it. A reply longer than the screen runs on below, and the arrow takes you to the end.
- A form with several questions ends on a review page. Tap an answer to change it, then submit from there.
- Answered questions stay in the reply with your answers, and a dismissed question shows as skipped. Copy conversation includes them. While a question is open, the reply says it is waiting for your answer.
- A code block taller than the screen has a second copy button at its end.

### 🐛 Fixed

- Dismissing a question no longer ends the reply with an error.

## [1.1.0] - 2026-09-27

### ✨ Added

- Rename a chat from its menu, or long press it in the sidebar and choose Rename.
- Copy conversation in the chat menu copies the whole chat as Markdown, with the title and each message under who wrote it. Replies keep only their answer, and attachments appear by name.
- Edit your last message. Long press it and choose Edit, change the text in the composer and send. The message is replaced and the reply runs again. Cancel brings back whatever you had typed before.
- Keep a temporary chat. A temporary chat now says so under its title, and Keep this chat in its menu turns it into a normal chat that stays when you leave.

### 🔄 Changed

- Long press your own message for Copy, Select text and Edit. The copy button under it is gone. Select text opens the message full screen, so you can select just part of it.
- Long press a chat in the sidebar for Rename, Select and Delete. Selecting several chats now starts from Select.
- Disconnect in Settings is now Forget server. It clears the saved address and password along with the chats cached on the device, and your chats stay on the server. Editing the address or password shows Save & reconnect and Cancel, and a saved password shows as Saved.
- With no server set up, the composer stays locked and asks you to connect one, and the sidebar links to Settings.
- The Dynamic color option is now called Material You.

### 🧩 Improved

- The sidebar groups chats under Today, Yesterday, Previous 7 days and Previous 30 days, then by month. Closing the sidebar clears the search.
- A failed reply shows what went wrong on the reply itself, with a Retry button. Other errors above the composer can be dismissed.
- Settings shows whether the app can reach your server, based on the last chat list refresh. After a relaunch it no longer asks you to tap Connect to check, and it says Can't reach the server when the refresh fails. The sidebar shows the same failure with a Retry button.

### 🐛 Fixed

- Screen readers announce the choices in a question card as radio buttons, checkboxes or links, matching how each behaves, instead of calling them all checkboxes.

## [1.0.0] - 2026-09-27

### 🔄 Changed

- Sending with no model picked opens the model picker instead of letting the server answer on one the app cannot name.

## [1.0.0-alpha06] - 2026-09-27

### ✨ Added

- Settings has a Default chat mode. Set it to Temporary and every new chat starts temporary.

### 🔄 Changed

- Update checks run at launch instead of every time you return to the app. A new switch in Settings turns the startup check off.

### 🧩 Improved

- The app shows placeholders while it waits: skeleton rows in the sidebar and the model picker, and a placeholder conversation in a chat with no cached transcript. A thin bar marks a refresh or a delete in flight, and buttons such as Connect and Submit spin until their action finishes.
- The first message in a new chat appears the moment you send it, with a placeholder reply under it, instead of holding the screen until the server creates the chat.

### 🐛 Fixed

- A server that is still starting no longer leaves the model list empty or half-filled. The app re-reads the catalog when the server announces a change, so the header and the picker fill in on their own.

## [1.0.0-alpha05] - 2026-09-27

### 🔄 Changed

- Haptic feedback now answers only toggles and long presses. Ordinary buttons stay quiet, as they do on Android and iOS.

### 🧩 Improved

- Question cards show one question at a time. Back and Next keep your answers until you submit. The composer locks while a question waits and points to the card above. Multi-selects accept a typed answer, and background notifications quote the actual question.

### 🐛 Fixed

- Opening a chat whose reply finished just before the app attached no longer leaves it thinking forever. It settles on the finished reply.
- Tables that follow text without a blank line render as tables instead of pipe-filled text.
- The navigation bar keeps the app theme after a relaunch on Android.
- Reading older messages while a reply taller than the screen streams no longer drags the list on Android.

## [1.0.0-alpha04] - 2026-09-26

### ✨ Added

- Replies keep working on Android when you leave the app. An ongoing note stays up while they run, and you get a notification when a reply finishes, fails, or needs an answer. Tapping it opens the chat.
- Delete several chats at once. Long press a chat in the sidebar to select more, then use select all or the trash button. Closing the sidebar or pressing back clears the selection.
- Haptic feedback, on by default. Buttons and gestures answer with a light tap. Turn it off in Settings under Interaction.
- You can copy messages you sent from the button next to your text.

### 🧩 Improved

- Replies show their work while they run. A live row says what the reply does, like Thinking or Reading files, and opens for detail. Finished replies fold earlier steps behind a Worked for label, with Thought kept as its own row.
- Opening a chat with a run still going attaches to it live, even if the run started on another client or before a restart.

## [1.0.0-alpha03] - 2026-09-26

### ✨ Added

- Temporary chats. Flip the switch on the new chat screen to start one. It stays out of the sidebar and the app deletes it when you leave. It appears only where the server allows deleting chats.
- Answer questions from the server without leaving the chat. When a run pauses to ask something, a card appears above the composer with text, number, yes or no, choice and multi-select fields plus links. Submit stays disabled until the answers check out, and Dismiss skips it.
- Take a photo to attach from the attachment sheet, and tap any image thumbnail to see it full screen. Tap again or press back to close it.
- Copy a finished reply again with the copy button under it. It shows a check mark for a moment after copying. Code blocks keep their own copy button.

### 🔄 Changed

- Settings no longer has a default model. New chats start with whatever model you picked last, for each provider. Your old default carries over as that starting point.
- The composer is now a two-row card with the field on top and attach, reasoning and send below. The keyboard drops after you send. Sheets sit above the keyboard, drag down to dismiss, and closing one drops the keyboard too.
- Delete confirmation and delete errors now use a themed in-app dialog that matches light and dark mode.

### 🧩 Improved

- The model picker is now a small browser. Pick a provider from the rail on the left or open Favorites, star models to keep them there, search across every provider at once, and it opens on the model you already use. Context sizes still show under each name.
- Streaming replies render as formatted markdown while they arrive. There is no plain text tail, so nothing shifts when the reply finishes.

### 🐛 Fixed

- A message that fails to send puts your text back in the composer instead of losing it.
- Reading older messages while a reply streams no longer drags the list. Stay at the bottom and it still follows the reply.
- A sideways swipe inside a long code block now scrolls the code instead of opening the sidebar. Attachment rows behave the same way.
- A chat that the server fails to delete stays in the sidebar with an error instead of vanishing.
- Launching with light or dark forced no longer flashes the first frame in the system theme. On Android the navigation bar icons follow the app theme and the bar blends with the screen.

### ⚡️ Performance

- Streaming writes the transcript once per frame, saves it at most once a second, and re-renders only the message list. Long replies stay smooth.

## [1.0.0-alpha02] - 2026-09-26

### ✨ Added

- The app updates itself on Android
- Reasoning level, for models that offer one.
- Material You colours.

### 🧩 Improved

- The model picker shows each model's context size under its name, e.g. "200K context", so you can tell a small model from a large one before switching.

### 🔄 Changed

- Swipe right from anywhere on a chat to open the sidebar. Before, only the left fifth of the screen did it. Sideways swipes inside a code block or table still scroll that block, and a swipe that starts out vertical still scrolls the chat.

### 🗑️ Removed

- Copy reply and share reply are no longer under a finished message. Code blocks keep their copy button, and regenerate a reply is where it was.
- The suggestion chips that sat above the composer in an empty chat are gone.

### 🐛 Fixed

- The composer sat under the keyboard when a chat opened with the keyboard already up, which happened when you sent the first message from the new chat screen or started a new chat while typing. The field now takes the focus and stays visible.
- Rows and cards inside sheets, menus and the composer blended into the panel behind them in dark mode. They now sit one step lighter than their surroundings, and quotes, inline code and table headers in the update notes follow the card they are on.

## [1.0.0-alpha01] - 2026-09-25

### ✨ Added

- First alpha build. Point the app at an OpenCode server you control, entering its URL in Settings along with the server password if you set one. The password goes to the device's secure storage, and your conversations stay on the server. Requires OpenCode 2.0.16 or newer.
- Replies stream in and render as Markdown while they arrive. Code blocks and whole replies each have a copy button.
- Model reasoning sits in a collapsible "Thought process" panel above the answer, labelled "Thinking…" while the model works.
- Stop a reply mid-sentence with the send button, which turns into a stop control, or regenerate the last reply from the message actions.
- When the connection drops mid-reply, the app reconnects and reconciles the transcript with whatever the server finished in the meantime. A stall is caught even if no data arrives at all.
- A sidebar lists the chats your server knows about, with search, a dot on chats that are still answering, and delete on long press. Deleting is also available from the chat menu.
- Set a default model for new chats in Settings, then switch models for any single chat from its title or the header menu.
- Attach photos from your library or files from the file picker, and drop them again before sending.
- Light, dark, or system appearance.

[1.4.1]: https://github.com/pa2x2/openchat/releases/tag/v1.4.1
[1.4.0]: https://github.com/pa2x2/openchat/releases/tag/v1.4.0
[1.3.2]: https://github.com/pa2x2/openchat/releases/tag/v1.3.2
[1.3.0]: https://github.com/pa2x2/openchat/releases/tag/v1.3.0
[1.2.1]: https://github.com/pa2x2/openchat/releases/tag/v1.2.1
[1.2.0]: https://github.com/pa2x2/openchat/releases/tag/v1.2.0
[1.1.0]: https://github.com/pa2x2/openchat/releases/tag/v1.1.0
[1.0.0]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0
[1.0.0-alpha06]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0-alpha06
[1.0.0-alpha05]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0-alpha05
[1.0.0-alpha04]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0-alpha04
[1.0.0-alpha03]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0-alpha03
[1.0.0-alpha02]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0-alpha02
[1.0.0-alpha01]: https://github.com/pa2x2/openchat/releases/tag/v1.0.0-alpha01
