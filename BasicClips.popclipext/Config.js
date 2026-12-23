// #popclip
// name: BasicClips
// identifier: com.github.tarakanof.popclip.basicclips
// description: Save the selected text or link to BasicClips.
// keywords: bookmark save clip quote note link read later
// icon: symbol:paperclip
// popclipVersion: 6285
// language: javascript
// entitlements: [dynamic]
// app:
//   name: BasicClips
//   link: https://basicappleguy.com/basicclips
//   checkInstalled: true
//   bundleIdentifiers: [BasicAppleGuy.BasicClips]

const HELP = "Can't open BasicClips. Turn it on in System Settings > General > Login Items & Extensions > Sharing.";

async function save(item) {
  try {
    await popclip.share("BasicAppleGuy.BasicClips.ShareExtension", [item]);
  } catch (error) {
    print("BasicClips share failed:", String(error));
    popclip.showText(HELP);
  }
}

// BasicClips can't receive a link and text together, so the text goes on the
// clipboard, ready to paste into the clip's Notes.
async function savePage(input, options, context) {
  if (options.copyText) await popclip.copyText(input.text);
  await save({ url: context.browserUrl });
}

async function saveSelection(input, options, context) {
  if (popclip.modifiers.shift && context.browserUrl) {
    await savePage(input, options, context);
  } else if (input.isUrl) {
    // PopClip also recognises addresses typed without "https://".
    const text = input.text.trim();
    await save({ url: /^https?:\/\//i.test(text) ? text : (input.data.urls[0] ?? `https://${text}`) });
  } else {
    // BasicClips keeps only the link when shared text contains one.
    if (options.copyText && input.data.urls.length > 0) await popclip.copyText(input.text);
    await save(input.text);
  }
}

defineExtension({
  options: [
    {
      identifier: "showPage",
      type: "boolean",
      label: "Show page icon in browsers",
      description: "Adds a globe that saves the page you're on. Shift-clicking the paperclip does the same.",
    },
    {
      identifier: "copyText",
      type: "boolean",
      label: "Copy text for Notes",
      description: "When BasicClips can only take a link, copy the selected text so you can paste it into Notes. Replaces your clipboard.",
    },
    {
      identifier: "setup",
      type: "heading",
      label: "Setup",
      description: "BasicClips must be on in System Settings > General > Login Items & Extensions > Sharing.",
    },
  ],
  // Runs each time the PopClip bar appears, so the globe shows only in browsers.
  actions: (input, options, context) => {
    if (!input.text.trim()) return [];
    const actions = [{ title: "Save to BasicClips", icon: "symbol:paperclip", code: saveSelection }];
    if (options.showPage && context.browserUrl && !input.isUrl) {
      actions.push({ title: "Save Page to BasicClips", icon: "symbol:globe", code: savePage });
    }
    return actions;
  },
});
