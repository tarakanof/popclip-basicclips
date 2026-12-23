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

Select something, click an icon, then press ⌘↩ to save the clip.

| Icon | Selection | What is saved |
| --- | --- | --- |
| Paperclip | Text | A text clip |
| Paperclip | Only a web address | A link |
| Paperclip | Text that contains a web address | The link. The full text is copied, so you can paste it into Notes. |
| Globe | Text on a web page | A link to the page. The selected text is copied, so you can paste it into Notes. |

The globe appears only in browsers that PopClip can read the page address from. Holding **Shift** as you click the paperclip does the same as the globe.

BasicClips can't receive a link and text together. That is why the extension copies the text in those cases, which replaces what was on your clipboard.

## Settings

- **Show page icon in browsers**: turn off to hide the globe. Shift-click still works.
- **Copy text for Notes**: turn off to leave your clipboard alone. BasicClips then gets only the link.

## Privacy

The extension passes your selection to BasicClips on your Mac and sends nothing anywhere else. BasicClips itself may go online to fetch a link's preview.

## Changelog

- 2026-12-24: Initial release.
