// Screenshot comparison only (roadmap item 99). The main browser suite does not run it.
// Pictures to compare with live in browser-tests/screens/baseline and come from GitHub's Linux runner, never from a laptop.
module.exports = {
  testDir: "browser-tests/screens",
  testMatch: /screens\.js$/,
  snapshotPathTemplate: "browser-tests/screens/baseline/{arg}{ext}",
  outputDir: "screens-report",
  reporter: [["list"]],
  workers: 2,
  expect: { toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css", maxDiffPixelRatio: 0.01 } },
  use: { viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [] } }
};
