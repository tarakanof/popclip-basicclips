// #popclip
// name: BasicClips
// identifier: com.github.tarakanof.popclip.basicclips
// description: Save the selected text or link to BasicClips.
// keywords: bookmark save clip quote note link read later
// icon: symbol:paperclip
// popclipVersion: 6285
// language: javascript
// app:
//   name: BasicClips
//   link: https://basicappleguy.com/basicclips
//   checkInstalled: true
//   bundleIdentifiers: [BasicAppleGuy.BasicClips]

const { input, context, modifiers } = popclip;
const text = input.text.trim();
const pageUrl = modifiers.shift ? context.browserUrl : "";

let item = input.text;
let textDropped = false;
if (pageUrl) {
  item = { url: pageUrl };
  textDropped = true;
} else if (input.isUrl) {
  // PopClip also recognises addresses typed without "https://".
  item = { url: /^https?:\/\//i.test(text) ? text : (input.data.urls[0] ?? `https://${text}`) };
} else {
  // BasicClips keeps only the link when shared text contains one.
  textDropped = input.data.urls.length > 0;
}

// Leave the text on the clipboard so it can be pasted into the clip's Notes.
if (textDropped) await popclip.copyText(input.text);

try {
  await popclip.share("BasicAppleGuy.BasicClips.ShareExtension", [item]);
} catch (error) {
  print("BasicClips share failed:", String(error));
  popclip.showText("Can't open BasicClips. Turn it on in System Settings > General > Login Items & Extensions > Sharing.");
}
