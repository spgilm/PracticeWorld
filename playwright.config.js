// Minimal Playwright config.
//
// The home screen's "More places and activities" catalog groups start folded
// closed for a first-time visitor (see browseSection() in src/app.js) to keep
// the home screen from loading as one very long, fully-expanded page. The
// existing browser-tests suite was written against the groups being open —
// it exercises gameplay inside each group, not the fresh-visit folded state —
// so tests load with every group already opened via this stored localStorage
// fixture, matching a visitor who has already explored the catalog once.
//
// This keeps the suite's hundreds of "click straight into a catalog activity"
// steps valid without rewriting them, while the real default a new visitor
// sees stays closed. A dedicated test (browser-tests/catalog-fold.spec.js)
// covers the actual fresh-visit folded behavior with a clean storage state.
module.exports = {
  use: {
    storageState: require("path").join(__dirname, "browser-tests/fixtures/catalog-open-state.json"),
  },
};
