const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const source = readFileSync(join(__dirname, "../BasicClips.popclipext/Config.js"), "utf8");
const AsyncFunction = (async () => {}).constructor;

async function run(text, { urls = [], isUrl = false, shift = false, browserUrl = "", fail = false } = {}) {
  const calls = { shared: null, copied: null, shown: null };
  await new AsyncFunction("popclip", "print", source)(
    {
      input: { text, isUrl, data: { urls } },
      context: { browserUrl },
      modifiers: { shift },
      copyText: (value) => { calls.copied = value; },
      showText: (value) => { calls.shown = value; },
      share: async (service, items) => {
        assert.equal(service, "BasicAppleGuy.BasicClips.ShareExtension");
        if (fail) throw new Error("unknown service");
        calls.shared = items;
      },
    },
    () => {},
  );
  return calls;
}

const page = "https://example.com/page";

test("plain text is shared unchanged and the clipboard is left alone", async () => {
  const calls = await run("line 1\n  line 2", { browserUrl: page });
  assert.deepEqual(calls, { shared: ["line 1\n  line 2"], copied: null, shown: null });
});

test("a lone address is shared as a link", async () => {
  const url = "https://example.com/a?b=c+d";
  const calls = await run(` ${url}\n`, { isUrl: true, urls: [url] });
  assert.deepEqual(calls, { shared: [{ url }], copied: null, shown: null });
});

test("an address without a scheme becomes a full link", async () => {
  assert.deepEqual((await run("popclip.app", { isUrl: true, urls: ["https://popclip.app"] })).shared, [{ url: "https://popclip.app" }]);
  assert.deepEqual((await run("popclip.app", { isUrl: true })).shared, [{ url: "https://popclip.app" }]);
});

test("text containing a link is also copied", async () => {
  const text = `see ${page} now`;
  const calls = await run(text, { urls: [page] });
  assert.deepEqual(calls, { shared: [text], copied: text, shown: null });
});

test("shift saves the page and copies the quote", async () => {
  const calls = await run("a quote", { shift: true, browserUrl: page });
  assert.deepEqual(calls, { shared: [{ url: page }], copied: "a quote", shown: null });
});

test("shift outside a browser acts like a normal click", async () => {
  assert.deepEqual((await run("a quote", { shift: true })).shared, ["a quote"]);
});

test("a failed share explains how to turn BasicClips on, within PopClip's 160 characters", async () => {
  const { shown } = await run("text", { fail: true });
  assert.match(shown, /System Settings/);
  assert.ok(shown.length <= 160);
});
