"""picture-font.py: draws the app's small pictures (emoji) in one style, as a color font.

Every phone draws emoji in its own way. With this font they look the same everywhere, in flat colors like the scenes. The
text on the page doesn't change, so a screen reader still says the same names. A picture that isn't in the font falls back
to the phone's own.

The drawings are from Twemoji (CC BY 4.0). A drawing in scripts/pictures/ takes the place of the one with the same name.
Colors marked MINE belong to hands and other body parts, so the page can give them the player's own skin tone.
The font has two lists of colors. The second is for dark pages: a nearly black shape at the edge of a picture, such as a
phone, is light gray there, so it doesn't disappear. Dark parts inside a picture, such as eyes, stay dark.

A sign that is text on its own, such as a pause sign, stays text. Only with the "draw me" mark (FE0F) after it is it a picture.

The Picture font workflow runs this, and it also updates the list of characters in styles/12-one-look.css. By hand:
  npm pack @iconify-json/twemoji@1.2.5 && tar xf iconify-json-twemoji-1.2.5.tgz
  pip install fonttools==4.67.0 brotli==1.2.1 picosvg==0.23.0 skia-pathops==0.9.2
  node scripts/picture-list.js | python3 scripts/picture-font.py package src/fonts
"""
import json
import pathlib
import re
import sys

import pathops
from fontTools.colorLib.builder import ColorPaletteType, buildCOLR, buildCPAL
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.misc.transform import Transform
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import newTable
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from picosvg.svg import SVG

FAMILY = "PracticeWorld Pictures"
UPEM = 1000
SIZE = 1100  # A picture is a little larger than the letters beside it,
BOTTOM = -200  # and sits a little below the line, so its middle is level with the middle of a capital letter.
ADVANCE = 1220
BUILT = 3849984000  # January 1, 2026, in seconds since 1904, the way fonts count.
DARK_PAGE = "#9aaab6"  # What a nearly black edge turns into on a dark page.
# Older characters that are pictures without a mark.
ALWAYS_PICTURES = set("⌚⌛⏩⏪⏫⏬⏰⏳◽◾☔☕♈♉♊♋♌♍♎♏♐♑♒♓♿⚓⚡⚪⚫⚽⚾⛄⛅⛎⛔⛪⛲⛳⛵⛺⛽✅✊✋✨❌❎❓❔❕❗➕➖➗➰➿⬛⬜⭐⭕")
# People have real skin tones and different hair, like the people in the scenes. The package has these drawings too.
PEOPLE = {
    "1f468": "1f468-1f3fe-200d-1f9b1", "1f469": "1f469-1f3fd", "1f9d1": "1f9d1-1f3fd-200d-1f9b1", "1f475": "1f475-1f3fd",
    "1f9d1-200d-1f91d-200d-1f9d1": "1f9d1-1f3fe-200d-1f91d-200d-1f9d1-1f3fd", "1f64b-200d-2640": "1f64b-1f3fd-200d-2640",
    "1f6b6": "1f6b6-1f3fd", "1f3c3": "1f3c3-1f3fe", "1f9cd": "1f9cd-1f3fe", "1f937": "1f937-1f3fe", "1f645": "1f645-1f3fd",
    "1f646": "1f646-1f3fe", "1f487": "1f487-1f3fe", "1f9d8": "1f9d8-1f3fd", "1f9d6": "1f9d6-1f3fd", "1f483": "1f483-1f3fe",
    "1f938": "1f938-1f3fd", "1f3cb": "1f3cb-1f3fe", "1f9d1-200d-1f3eb": "1f9d1-1f3fe-200d-1f3eb",
    "1f9d1-200d-1f4bc": "1f9d1-1f3fd-200d-1f4bc", "1f9d1-200d-2695": "1f9d1-1f3fd-200d-2695",
    "1f469-200d-2695": "1f469-1f3fe-200d-2695", "1f9d1-200d-1f692": "1f9d1-1f3fd-200d-1f692",
}
# The same thing in another color, for when the color matters: a white shirt goes with the lights. Each is written as the
# picture, a joiner and a colored square, the way the emoji for a black cat is made. A phone without this font shows the
# two side by side. The second part says which colors change.
RECOLORED = {
    "1f455-200d-2b1c": ("1f455", {"#3b88c3": "#f5f8fa", "#55acee": "#ccd6dd"}),
    "1f455-200d-1f7e5": ("1f455", {"#3b88c3": "#dd2e44", "#55acee": "#be1931"}),
    "1f456-200d-2b1b": ("1f456", {"#3b88c3": "#2f4468", "#226699": "#1d2d4a"}),
    "1f9e6-200d-2b1b": ("1f9e6", {"#55acee": "#3d464d", "#1c6399": "#292f33", "#ffcc4d": "#66757f"}),
    "1f392-200d-1f7e6": ("1f392", {"#be1931": "#3b88c3", "#a0041e": "#226699", "#c1694f": "#55acee", "#662113": "#1a4b73"}),
    "1f48a-200d-2b1c": ("1f48a", {"#bb1a34": "#ccd6dd", "#fdcb58": "#f5f8fa"}),
    "2615-200d-1f7e5": ("2615", {"#f5f8fa": "#dd2e44", "#ccd6dd": "#be1931", "#99aab5": "#8c1024"}),
    "2615-200d-1f7e6": ("2615", {"#f5f8fa": "#55acee", "#ccd6dd": "#3b88c3", "#99aab5": "#226699"}),
}
# White things get a gray edge, or they would disappear on a white card. Dark clothes get it for a dark card.
EDGED = {"1f455-200d-2b1c", "1f48a-200d-2b1c", "1f456-200d-2b1b", "1f9e6-200d-2b1b"}
# The first three colors belong to the player. Until the page sets them, they are those of the starting character.
MY_COLORS = ("#dca878", "#9a7654", "#47352b")
SKIN, SHADE, HAIR = "#ffdc5d", "#ef9645", "#ffac33"
# A few hands are drawn in slightly different yellows. In a handshake, the other hand is another person's.
HAND_COLORS = {"#ffdb5e": SKIN, "#ee9547": SHADE, "#f9ca55": SHADE, "#ffcc4d": "#8a5a3c"}
# Hands, other body parts and "I": the first three colors of the font are only theirs.
MINE = set("1f44b 270b 1f590 1f44d 1f44e 1f44c 1f448 1f449 1f446 1f447 261d 270c 270a 1f44a 1f932 1f450 1f64c 1f64f 1f44f 1f4aa "
           "1f9b5 1f9b6 1f442 1f443 1f9bb 1f91d 270d 1faf6 1f64b 1f91a 1faf1 1faf2 1faf4".split())


def drawings(package, names):
    """The SVG of each picture: our own drawing when there is one, or the one from the package."""
    icons = json.loads((package / "icons.json").read_text())
    chars = json.loads((package / "chars.json").read_text())
    ours = pathlib.Path(__file__).parent / "pictures"
    plain = {key.replace("-fe0f", ""): name for key, name in chars.items()}
    found = {}
    for name in names:
        own = ours / f"{name}.svg"
        if own.exists():
            found[name] = own.read_text()
            continue
        icon = plain.get(PEOPLE.get(name, RECOLORED.get(name, [name])[0]))
        icon = icons.get("aliases", {}).get(icon, {}).get("parent", icon)
        if icon in icons["icons"]:
            body = icons["icons"][icon]["body"].replace(' href="#', ' xlink:href="#')
            found[name] = f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 36 36">{body}</svg>'
    return found


def layers(svg, name=""):
    """Each colored shape of a drawing from back to front, as (font outline, color with its strength)."""
    new = HAND_COLORS if name in MINE else RECOLORED.get(name, ("", {}))[1]
    place = Transform(SIZE / 36, 0, 0, -SIZE / 36, (ADVANCE - SIZE) / 2, BOTTOM + SIZE)
    for shape in SVG.fromstring(svg).topicosvg().shapes():
        pen = TTGlyphPen(None)
        parse_path(shape.as_path().d, TransformPen(Cu2QuPen(pen, 1.0), place))
        glyph = pen.glyph()
        if glyph.numberOfContours:
            fill = color(shape.fill)
            yield glyph, (new.get(fill, fill), round(shape.opacity * shape.fill_opacity, 2))


def edge(shapes):
    """A gray line around a drawing: everything together, a little wider, behind the rest."""
    whole = pathops.Path()
    for glyph, _ in shapes:
        whole = pathops.op(whole, outline(glyph), pathops.PathOp.UNION)
    line = pathops.Path(whole)
    line.stroke(56, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    line.convertConicsToQuads()
    pen = TTGlyphPen(None)
    pathops.op(whole, line, pathops.PathOp.UNION).draw(Cu2QuPen(pen, 1.0))
    return pen.glyph(), ("#8899a6", 1.0)


def brightness(c):
    """How bright a color looks, from 0 to 1."""
    r, g, b = (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return 0.2126 * r ** 2.2 + 0.7152 * g ** 2.2 + 0.0722 * b ** 2.2


def outline(glyph):
    """The outline of a shape, for working out where shapes cover each other."""
    path = pathops.Path()
    glyph.draw(path.getPen(glyphSet=None), None)
    path.simplify(fix_winding=True)
    return path


def dark_edges(shapes):
    """Which shapes are nearly black and stick out from under the lighter ones, so a dark page would swallow them."""
    light = pathops.Path()
    for glyph, (c, _) in shapes:
        if brightness(c) >= 0.06:
            light = pathops.op(light, outline(glyph), pathops.PathOp.UNION)
    found = set()
    for i, (glyph, (c, _)) in enumerate(shapes):
        if brightness(c) < 0.06:
            own = outline(glyph)
            if abs(pathops.op(own, light, pathops.PathOp.DIFFERENCE).area) > 0.2 * abs(own.area):
                found.add(i)
    return found


def color(text):
    """A color as #rrggbb."""
    text = {"black": "#000000", "white": "#ffffff", "red": "#ff0000"}.get(text.lower(), text.lower())
    return "#" + "".join(c * 2 for c in text[1:]) if len(text) == 4 else text


def build(svgs, out):
    """Makes the font: a glyph for each picture, a glyph for each of its shapes, and the list of colors."""
    glyphs = {".notdef": TTGlyphPen(None).glyph(), "zwj": TTGlyphPen(None).glyph(), "draw": TTGlyphPen(None).glyph()}
    # Each color with its strength, and whether it changes on a dark page.
    palette = [(SKIN, 1.0, False), (SHADE, 1.0, False), (HAIR, 1.0, False)]
    shared, colr = {}, {}
    parts = sorted({int(code, 16) for name in svgs for code in name.split("-")} - {0x200D})
    for name, svg in svgs.items():
        painted, pen = [], TTGlyphPen(glyphs)
        shapes = list(layers(svg, name))
        if name in EDGED:
            shapes.insert(0, edge(shapes))
        # People keep their own hair on a dark page.
        edges = set() if name in PEOPLE or name in MINE or name in EDGED else dark_edges(shapes)
        for i, (glyph, paint) in enumerate(shapes):
            key = str((list(glyph.coordinates), glyph.endPtsOfContours, list(glyph.flags)))
            if key not in shared:
                shared[key] = f"shape{len(shared)}"
                glyphs[shared[key]] = glyph
            if name in MINE and paint[1] == 1 and paint[0] in (SKIN, SHADE, HAIR):
                index = (SKIN, SHADE, HAIR).index(paint[0])
            else:
                entry = (*paint, i in edges)
                if entry not in palette[3:]:
                    palette.append(entry)
                index = palette.index(entry, 3)
            painted.append((shared[key], index))
            pen.addComponent(shared[key], (1, 0, 0, 1, 0, 0))
        base = "pic_" + name.replace("-", "_")
        # Without color support the shapes are drawn in one color, which is still the right outline.
        glyphs[base] = pen.glyph()
        colr[base] = painted

    singles = {int(name, 16): "pic_" + name for name in svgs if "-" not in name}
    # A part that only appears inside a longer picture still needs a glyph, so the browser can put the picture together.
    for code in parts:
        if code not in singles:
            glyphs[f"part_{code:x}"] = TTGlyphPen(None).glyph()
            singles[code] = f"part_{code:x}"
    signs = {code: name for code, name in singles.items() if is_sign(code)}
    order = list(glyphs)
    font = FontBuilder(UPEM, isTTF=True)
    font.setupGlyphOrder(order)
    font.setupCharacterMap({**{code: name for code, name in singles.items() if code not in signs}, 0x200D: "zwj", 0xFE0F: "draw"})
    font.setupGlyf(glyphs)
    table = font.font["glyf"]
    font.setupHorizontalMetrics({n: (ADVANCE if n.startswith(("pic_", "part_")) or n == ".notdef" else 0, getattr(table[n], "xMin", 0) or 0) for n in order})
    font.setupHorizontalHeader(ascent=900, descent=-200)
    font.setupOS2(sTypoAscender=900, sTypoDescender=-200, usWinAscent=900, usWinDescent=200)
    font.setupPost(keepGlyphNames=False)
    font.setupNameTable({
        "familyName": FAMILY, "styleName": "Regular", "fullName": FAMILY, "psName": "PracticeWorldPictures-Regular",
        "copyright": "Drawings: Twemoji, Copyright Twitter, Inc and other contributors. Some redrawn for PracticeWorld.",
        "licenseDescription": "CC BY 4.0", "licenseInfoURL": "https://creativecommons.org/licenses/by/4.0/",
    })
    ttf = font.font
    # The "draw me" mark after a character asks for the picture. This table has the picture for each of them.
    marks = CmapSubtable.newSubtable(14)
    marks.platformID, marks.platEncID, marks.language, marks.cmap = 0, 5, 0xFF, {}
    marks.uvsDict = {0xFE0F: [(code, signs.get(code)) for code in sorted(singles)]}
    ttf["cmap"].tables.append(marks)
    joined = sorted((n for n in svgs if "-" in n), key=lambda n: -n.count("-"))
    rules = []
    for name in joined:
        codes = [int(c, 16) for c in name.split("-")]
        glyph_names = ["zwj" if c == 0x200D else singles[c] for c in codes]
        rules.append(f"  sub {' '.join(glyph_names)} by pic_{name.replace('-', '_')};")
    if rules:
        addOpenTypeFeaturesFromString(ttf, "languagesystem DFLT dflt;\nfeature ccmp {\n" + "\n".join(rules) + "\n} ccmp;")
    ttf["COLR"] = buildCOLR(colr, version=0, glyphMap=ttf.getReverseGlyphMap())
    rgba = lambda c, a: tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)) + (a,)
    palette[:3] = [(c, 1.0, False) for c in MY_COLORS]
    ttf["CPAL"] = buildCPAL(
        [[rgba(c, a) for c, a, _ in palette], [rgba(DARK_PAGE if changes else c, a) for c, a, changes in palette]],
        paletteTypes=[ColorPaletteType.USABLE_WITH_LIGHT_BACKGROUND, ColorPaletteType.USABLE_WITH_DARK_BACKGROUND],
    )
    # A fixed date, so building the same pictures again gives the same file.
    ttf["head"].created = ttf["head"].modified = BUILT
    ttf.recalcTimestamp = False
    ttf.flavor = "woff2"
    ttf.save(out / "practiceworld-pictures.woff2")
    return singles, palette


def is_sign(code):
    """Whether a character is text unless it is marked: the older signs, such as a gear or a heart from before emoji."""
    return code < 0x1F000 and chr(code) not in ALWAYS_PICTURES


def ranges(codes):
    """The characters in the font as a CSS unicode-range, so the browser fetches the font only for a page that has one."""
    codes, spans = sorted(codes), []
    for code in codes:
        if spans and code == spans[-1][1] + 1:
            spans[-1][1] = code
        else:
            spans.append([code, code])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in spans)


if __name__ == "__main__":
    package, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    names = json.load(sys.stdin)
    svgs = drawings(package, names)
    missing = [name for name in names if name not in svgs]
    singles, palette = build(svgs, out)
    here = pathlib.Path(__file__).parent
    (here / "pictures" / "list.json").write_text(json.dumps(sorted(svgs)).replace(", ", ",\n") + "\n")
    look = here.parent / "styles" / "12-one-look.css"
    look.write_text(re.sub(r"(practiceworld-pictures\.woff2[^}]*unicode-range:)[^;}]*", lambda m: m[1] + ranges({*singles, 0x200D, 0xFE0F}), look.read_text()))
    size = (out / "practiceworld-pictures.woff2").stat().st_size
    print(f"{len(svgs)} pictures, {len(palette)} colors, {size / 1024:.0f} KB. Not found: {', '.join(missing) or 'none'}")
