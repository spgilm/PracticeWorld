/** ui-play-corner.js — "Games and extras" on the Play page. Features register a tile; app.js asks
 * for the section while building Home. */
const playCorner=(()=>{
  const tiles=[];
  function register(tile){ const i=tiles.findIndex(t=>t.id===tile.id); if(i>=0) tiles[i]=tile; else tiles.push(tile); }
  function section() {
    const box=el("section",undefined,"play-corner");
    box.dataset.catalog="play-corner";
    box.setAttribute("aria-labelledby","play-corner-title");
    const h=el("h3","Games and extras"); h.id="play-corner-title";
    const grid=el("div",undefined,"picture-row picture-row-small play-corner-grid");
    const ordered=globalThis.interestTags?interestTags.rank(tiles,interestTags.load()):tiles;
    for(const t of ordered) {
      const b=worldTile(t.label,t.open,t.icon,t.tone);
      b.classList.add("play-corner-tile");
      b.dataset.tile=t.id;
      b.dataset.secondaryScan="true";
      if(pictureTiles.has(t.id)) pictureTiles.dress(b,t.id);
      grid.append(b);
    }
    box.append(h,grid);
    return box;
  }
  return {register,section,tiles};
})();
