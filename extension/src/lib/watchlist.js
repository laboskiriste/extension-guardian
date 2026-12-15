// "Watch before you install": extensions the user doesn't have yet but wants
// Guardian to keep an eye on. Only the extension id leaves the device, the
// same as for installed extensions.

export const MAX_WATCHED = 20;

const CHROME_ID = /(?:^|[/=])([a-p]{32})(?=$|[/?#&])/;

// Takes what the user pasted: a Chrome Web Store link, a bare 32-letter id,
// a Firefox Add-ons link, or an add-on slug. Returns the id, or null.
export function parseExtensionRef(input, { firefox = false } = {}) {
  const text = String(input ?? '').trim();
  if (!text) return null;
  if (firefox) {
    const m = /addons\.mozilla\.org\/(?:[a-z-]+\/)?(?:firefox\/)?addon\/([^/?#\s]+)/i.exec(text);
    const slug = m ? decodeURIComponent(m[1]) : text;
    return /^[\w.@{}-]{1,100}$/.test(slug) ? slug : null;
  }
  return CHROME_ID.exec(text.toLowerCase())?.[1] ?? null;
}

// The alert for a change in a watched extension. The wording for removal
// differs because the user hasn't installed it.
export function watchedAlertText(change) {
  const title = `Watching: ${change.title}`;
  if (change.type === 'removed_from_store') {
    return { title, detail: 'It is no longer listed in the store. Think twice before installing it from anywhere else.' };
  }
  return { title, detail: change.detail };
}
