# Changelog

Versions of the Extension Guardian browser extension. The server and web checker in `../server` are deployed separately and are not listed here.

## 0.3.1 (2026-12-23)

- **The combined alert says what happened and when:** the serious "new owner and more access" alert now gives the day the new owner was noticed (with the previous and new developer), and the day each update added access, with what it added in plain words (for example "can now read and change every website"). It was asked for by several users. No new permissions, nothing new sent anywhere.

## 0.3.0 (2026-12-15)

- **Watch before you install:** paste the store link of an extension you are thinking of installing. Guardian shows who makes it, and warns you if the developer changes or it is removed from the store before or after you install it. Up to 20 extensions, checked every six hours with the rest. Free, no new permissions, and only the extension id is sent, like for installed extensions.

## 0.2.1 (2026-12-12)

- **New owner and more access together:** when an extension changes owner and, within 30 days, an update adds permissions or website access (in either order), Guardian raises one serious alert for the pair. Each change was already reported on its own and counted in the rating; this is the pattern behind sold extensions that turn bad, so it now gets its own notification.
- **Fix:** user counts the store shows in short form ("7M", "10K") are read correctly.

## 0.2.0 (2026-11-18)

- **No label means safe:** the ratings are now "Attention required", "Review recommended" and "No warning signs". The green "Low risk" is gone. Guardian reads declared permissions and public store information, not code, so "no warning signs" is never a guarantee.
- **Popularity is context, not trust:** user count, update date, contact details and trader status no longer raise or lower the rating. They are listed as neutral facts. Popular extensions are the ones most worth buying or hijacking, and a small or finished one is not unsafe for being small or finished.
- **A suggested action** for every extension: "Act now", "Worth a look" or "Nothing to do now". Full access is never just "nothing to do".
- **Site access by reach:** none, specific sites, whole domains with their subdomains, or every website. The number of sites no longer decides it.
- **More permissions listed:** system memory, processor, storage and display, running processes, device and network attributes on managed ChromeOS devices, scanners, and `activeTab` as on-demand access. Permissions Guardian does not know are shown as "not rated" instead of counting as zero.
- **Fewer false alerts:** the same access written another way (for example `<all_urls>` and `*://*/*`) is not reported as a change. Widening one host to its whole domain is, and says so.
- **Fix:** the web checker could not read the package of extensions that need a recent browser (Bitwarden, for one) and showed no permissions.

## 0.1.7 (2026-11-14)

- **Share the checker:** after two weeks, and only once you've answered the rating card, the popup offers once to copy a link to the free web checker. Nothing is sent and the link has no referral code. Not shown on Firefox, where the checker doesn't apply.
- **More from Tinyward:** the Firefox version links to Unseen's Firefox add-on instead of its website.
- **New address:** links point to guardian.tinyward.org. The extension still checks developers through the same server address as before.

## 0.1.6 (2026-11-05)

- **Store name:** "Extension Guardian: Extension Security Checker", so people searching for extension security find it.
- **Ten languages in the store:** the name and short description are translated into German, Italian, Spanish, French, Brazilian Portuguese, Polish, Dutch, Turkish and Japanese. The extension itself is still in English.

## 0.1.5 (2026-11-02)

- **Keep off on these sites:** now covers every open tab, not only the active one. A bank left open in a background tab keeps the extension off until that tab is closed or leaves the site. No new permission.
- **Keep off on these sites:** an extension you turn back on by hand while one of your sites is open now stays on until you close it, instead of being turned off again on the next page.
- **Keep off on these sites:** the site box says when a site isn't valid or is already on the list. It accepts international domain names, IP addresses, ports and `*.example.com`.
- **Fewer repeated alerts:** the same warning isn't added or notified again within a week, for example when a store page flickers.
- **Fewer server calls:** when several extensions update at once, Guardian checks them in one request.
- **Cleanup:** alerts and data for extensions you removed are deleted, including ones removed while Guardian was off.
- **Fix:** two alerts created at the same moment could share an id, so dismissing one dismissed both.
- **Fix:** a check started right after install could flag every existing extension as new.
- **Popup:** a clear notice with "Try again" when the server or Firefox Add-ons can't be reached.
- **Popup:** a filter box once you have 8 or more extensions.
- **Popup:** "Copy the list as text" copies your extensions and their ratings. Nothing is sent anywhere.
- **Popup:** keyboard focus stays in place after every update, and more buttons have labels for screen readers.
- **More permissions explained**, such as passkey access (`webAuthenticationProxy`), user scripts, recently closed tabs and your account email.
- **Store parser:** reads "1 user" and decodes more HTML entities in developer names. This parser also runs on the server, so it applies there after the next deploy.
- **Welcome page:** mentions Keep off on these sites (Chrome) and links to the source code and privacy policy.
- **New owner detection:** a sale to a company is no longer missed. Non-trader listings show only "Offered by" and trader listings only the legal name, so when an extension switches from one to the other the two names are now compared. A developer registering as a business under the same name (or "Ltd", "Inc." and so on) isn't flagged; a new name with the same email is a medium alert.
- **Firefox:** adding or removing a co-author is a medium "authors changed" alert instead of "may have a new owner". Losing every original author is still a new owner.
- **Keep off on these sites:** runs on its own queue, so a slow store check never delays turning an extension off when a site opens.
- **Keep off on these sites:** can't leave an extension off for good. Guardian saves which extensions it turned off before turning them off, checks again every time it wakes, and turns everything back on if you take back the tabs permission.
- **Keep off on these sites:** the popup says that private windows count only if Guardian is allowed in incognito.
- **Store checks time out** after 15 seconds instead of waiting indefinitely.
- **Popup:** when the server answers but could check none of your extensions, it says so instead of "checked just now".
- **Server (deployed separately):** keeps working when its cache (Workers KV) fails or runs out of daily writes; no longer caches "not found" for made-up ids; limits store lookups to 30 per IP address per minute; treats a listed page with no developer as an error, so a store layout change can't silently turn off owner checks; parses pages several times faster. A daily GitHub Actions canary checks the parser against three known listings.

## 0.1.4 (2026-10-31)

- **Help after removal from the store:** the popup explains why a missing extension matters and what to do. For well-known Manifest V2 extensions it names a trusted replacement: uBlock Origin Lite for uBlock Origin and uMatrix, and Chrome's own settings for HTTPS Everywhere and The Great Suspender.
- **Keep off on these sites** (Chrome): turns an extension off while one of your sites is in the active tab, and back on when you leave. Uses the optional `tabs` permission, asked for only when you add a first site.
- **Welcome page** opened once after install.

## 0.1.3 (2026-10-31)

- **Firefox version:** checks developers against the public Firefox Add-ons API instead of our server. Add-ons that were never listed are shown as "not listed", not "removed".
- "More from Tinyward" link in the popup.

## 0.1.2 (2026-10-30)

- Sends at most 20 extension IDs per server request, to match the server's limit.
- Recognizes extensions installed from Edge Add-ons, and links the rating prompt to the Edge store when Guardian came from there.

## 0.1.1 (2026-10-28)

- Asks once for a store rating after a week of use, never while a serious alert is open.

## 0.1.0 (2026-10-28)

First release.

- Access and risk ratings for every installed extension.
- Warns when an extension gains permissions, changes owner, is removed from the Chrome Web Store, was sideloaded, or updates from outside the store.
