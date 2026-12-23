const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const source = readFileSync(join(__dirname, "../BasicClips.popclipext/Config.js"), "utf8");
const page = "https://example.com/page";
const PAPERCLIP = "symbol:paperclip";
const GLOBE = "symbol:globe";
const none = { shared: null, copied: null, shown: null };

function load(text, { urls = [], isUrl = false, browserUrl = "", shift = false, fail = false, ...settings } = {}) {
  const calls = { ...none };
  const popclip = {
    modifiers: { shift },
    copyText: async (value) => { calls.copied = value; },
    showText: (value) => { calls.shown = value; },
    share: async (service, items) => {
      assert.equal(service, "BasicAppleGuy.BasicClips.ShareExtension");
      if (fail) throw new Error("unknown service");
      calls.shared = items;
    },
  };
  let extension;
  new Function("popclip", "print", "defineExtension", source)(popclip, () => {}, (value) => { extension = value; });
  // PopClip turns boolean options on unless they set a default.
  const defaults = extension.options.filter((o) => o.type === "boolean").map((o) => [o.identifier, o.defaultValue ?? true]);
  const args = [{ text, isUrl, data: { urls } }, { ...Object.fromEntries(defaults), ...settings }, { browserUrl }];
  const actions = extension.actions(...args);
  return {
    icons: actions.map((action) => action.icon),
    click: async (icon) => { await actions.find((action) => action.icon === icon).code(...args); return calls; },
  };
}

test("the globe shows only for text in a browser", () => {
  assert.deepEqual(load("a quote").icons, [PAPERCLIP]);
  assert.deepEqual(load("a quote", { browserUrl: page }).icons, [PAPERCLIP, GLOBE]);
  assert.deepEqual(load(page, { isUrl: true, urls: [page], browserUrl: page }).icons, [PAPERCLIP]);
  assert.deepEqual(load(" \n", { browserUrl: page }).icons, []);
});

test("the globe can be hidden", () => {
  assert.deepEqual(load("a quote", { browserUrl: page, showPage: false }).icons, [PAPERCLIP]);
});

test("plain text is shared unchanged and the clipboard is left alone", async () => {
  const calls = await load("line 1\n  line 2", { browserUrl: page }).click(PAPERCLIP);
  assert.deepEqual(calls, { ...none, shared: ["line 1\n  line 2"] });
});

test("a lone address is shared as a link", async () => {
  const url = "https://example.com/a?b=c+d";
  const calls = await load(` ${url}\n`, { isUrl: true, urls: [url] }).click(PAPERCLIP);
  assert.deepEqual(calls, { ...none, shared: [{ url }] });
});

test("an address without a scheme becomes a full link", async () => {
  const expected = [{ url: "https://popclip.app" }];
  assert.deepEqual((await load("popclip.app", { isUrl: true, urls: ["https://popclip.app"] }).click(PAPERCLIP)).shared, expected);
  assert.deepEqual((await load("popclip.app", { isUrl: true }).click(PAPERCLIP)).shared, expected);
});

test("text containing a link is also copied", async () => {
  const text = `see ${page} now`;
  assert.deepEqual(await load(text, { urls: [page] }).click(PAPERCLIP), { ...none, shared: [text], copied: text });
});

test("the globe and Shift-click both save the page and copy the text", async () => {
  const expected = { ...none, shared: [{ url: page }], copied: "a quote" };
  assert.deepEqual(await load("a quote", { browserUrl: page }).click(GLOBE), expected);
  assert.deepEqual(await load("a quote", { browserUrl: page, shift: true, showPage: false }).click(PAPERCLIP), expected);
});

test("Shift outside a browser acts like a normal click", async () => {
  assert.deepEqual(await load("a quote", { shift: true }).click(PAPERCLIP), { ...none, shared: ["a quote"] });
});

test("copying can be turned off", async () => {
  const text = `see ${page} now`;
  assert.equal((await load(text, { urls: [page], copyText: false }).click(PAPERCLIP)).copied, null);
  assert.equal((await load("a quote", { browserUrl: page, copyText: false }).click(GLOBE)).copied, null);
});

test("a failed share explains how to turn BasicClips on, within PopClip's 160 characters", async () => {
  const { shown } = await load("text", { fail: true }).click(PAPERCLIP);
  assert.match(shown, /System Settings/);
  assert.ok(shown.length <= 160);
});
