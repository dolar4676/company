# Words -> outlines. stdin {"m": [words], "b": [words]}, argv[1] = font folder, stdout {"m": {word: [advance, path]}}
import json, os, re, sys
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FILES = {"m": "thmanyahsans-Medium.otf", "b": "thmanyahsans-Black.otf"}


def shaper(name):
    path = os.path.join(sys.argv[1], name)
    hbf, tt = hb.Font(hb.Face(hb.Blob.from_file_path(path))), TTFont(path)
    glyphs, order, cmap = tt.getGlyphSet(), tt.getGlyphOrder(), tt.getBestCmap()
    s = 1000 / tt["head"].unitsPerEm

    def shape(text):
        if any(ord(ch) not in cmap for ch in text):
            return None
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        if re.fullmatch(r"[٠-٩]+", text):
            buf.direction = "ltr"
        hb.shape(hbf, buf, {"kern": True, "liga": True})
        pen, x = SVGPathPen(glyphs, ntos=lambda v: str(round(v))), 0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            glyphs[order[info.codepoint]].draw(TransformPen(pen, (s, 0, 0, -s, (x + pos.x_offset) * s, -pos.y_offset * s)))
            x += pos.x_advance
        return [round(x * s), pen.getCommands()]

    return shape


ask = json.loads(sys.stdin.buffer.read().decode("utf-8"))
out = {}
for weight, words in ask.items():
    shape = shaper(FILES[weight])
    out[weight] = {w: g for w in words if (g := shape(w))}
sys.stdout.buffer.write(json.dumps(out, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
