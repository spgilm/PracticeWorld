/** town-growth.js — The town grows as stickers add up. Features only ever get added: earning a
 * sticker can open something new, and nothing closes again. */
const townGrowth = (() => {
  const features = Object.freeze(
    [
      { id: "flowers", at: 5, label: "Flower boxes bloom on the town square" },
      { id: "fountain", at: 10, label: "A fountain opens on the town square", decor: "poster" },
      { id: "mural", at: 20, label: "A mural goes up on the corner wall" },
      { id: "lights", at: 30, label: "String lights hang over the street", decor: "lights" },
      { id: "bakery", at: 45, label: "A bakery opens" },
      { id: "bookstore", at: 60, label: "A bookstore opens", decor: "shelf" }
    ].map(Object.freeze)
  );
  const unlocked = count => features.filter(f => Number.isFinite(count) && count >= f.at);
  /** Apartment items that come with town features; the original four are always open. */
  const extraDecor = features.filter(f => f.decor).map(f => f.decor);
  const decorOpen = (id, count) => !extraDecor.includes(id) || unlocked(count).some(f => f.decor === id);
  const next = count => features.find(f => !(count >= f.at)) || null;
  const current = () => unlocked(typeof stickerView !== "undefined" ? stickerView.count() : 0);
  return { features, unlocked, decorOpen, next, current, count: () => (typeof stickerView !== "undefined" ? stickerView.count() : 0) };
})();
if (typeof module === "object" && module.exports) module.exports = townGrowth;
else globalThis.townGrowth = townGrowth;
