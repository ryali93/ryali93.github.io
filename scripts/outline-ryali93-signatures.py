"""Draw local font outlines for the wordmark proofs, without shipping font files."""

import json
import os
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


font_dir = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"


def face(filename, axes=None):
    font = TTFont(font_dir / filename)
    return instantiateVariableFont(font, axes) if axes else font


def outline(font, text, x_height, x, baseline, tracking=0):
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    bounds = BoundsPen(glyphs)
    glyphs[cmap[ord("a")]].draw(bounds)
    scale = x_height / bounds.bounds[3]
    letters = []
    for char in text:
        glyph = glyphs[cmap[ord(char)]]
        out = SVGPathPen(glyphs, ntos=lambda value: f"{value:.2f}".rstrip("0").rstrip("."))
        glyph.draw(TransformPen(out, (scale, 0, 0, -scale, x, baseline)))
        x += glyph.width * scale + tracking
        letters.append({"path": out.getCommands(), "end": round(x, 2)})
    return letters, x


def signature(main, digits, height, digit_height, digit_y, tracking=0, *, accent=False, spacing=0):
    word, end = outline(main, "ryali", height, 1, 37, tracking)
    index, end = outline(digits, "93", digit_height, end + spacing, digit_y)
    return {
        "main": " ".join(glyph["path"] for glyph in word),
        "index": " ".join(glyph["path"] for glyph in index),
        "width": round(end + 2, 2),
        "accent": accent,
        "letters": word + index,
    }


segoe = face("seguisb.ttf")
consolas = face("consolab.ttf")
specs = [
    signature(face("bahnschrift.ttf", {"wght": 650, "wdth": 95}), segoe, 23, 19, 37),
    signature(face("georgiab.ttf"), segoe, 22, 17, 33, -0.6, spacing=2),
    signature(face("calibriz.ttf"), face("calibriz.ttf"), 23, 22, 37, -0.2, accent=True),
    signature(segoe, segoe, 23, 22, 37, -0.15),
    signature(consolas, consolas, 23, 17, 31, -1.25, spacing=1),
    signature(face("trebucbd.ttf"), segoe, 23, 20, 37, -0.45),
]
print(json.dumps(specs, separators=(",", ":")))
