# BasicClips

Save the selected text or link to [BasicClips](https://basicappleguy.com/basicclips), the clip library by Basic Apple Guy.

This is an unofficial extension, not made by the developer of BasicClips.

## Set up

macOS leaves new share extensions switched off, so turn on the one that comes with BasicClips:

1. Open **System Settings > General > Login Items & Extensions**.
2. Under **Extensions**, click the info button next to **Sharing**.
3. Turn on **BasicClips**.

Or run this in Terminal:

```
pluginkit -e use -i BasicAppleGuy.BasicClips.ShareExtension
```

## Use

Select something, click the paperclip, then press ⌘↩ to save the clip.

| Selection | What is saved |
| --- | --- |
| Text | A text clip |
| Only a web address | A link |
| Text that contains a web address | The link. The full text is copied, so you can paste it into Notes. |
| Anything in a browser, with **Shift** held as you click | A link to the page. The selected text is copied, so you can paste it into Notes. |

BasicClips keeps only the link when it receives text with a web address in it. That is why the extension copies the text in those cases, which replaces what was on your clipboard.

Shift-click needs a browser that PopClip can read the page address from. Elsewhere it works like a normal click.

## Privacy

The extension passes your selection to BasicClips on your Mac and sends nothing anywhere else. BasicClips itself may go online to fetch a link's preview.

## Changelog

- 2026-12-24: Initial release.
