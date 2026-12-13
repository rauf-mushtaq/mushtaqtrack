# Draws the MushtaqTrack icon (the MT mark and three speed stripes on a dark
# diagonal gradient) at any size, from its shapes on a 512-unit square.
# Usage: python3 tools/draw_icon.py SIZE OUT.png [--splash N]
#   --splash N: an N x N launch image instead: the plain background, with the
#   mark (no background square) in the middle.
import sys
from PIL import Image, ImageDraw

# Two diagonal gradients that meet with a hard edge across the middle (a sheen).
BG = [((11, 20, 38), (24, 38, 68)), ((19, 29, 59), (32, 39, 60))]
WHITE, YELLOW, RED, BLUE = (242, 244, 248), (255, 210, 63), (255, 90, 54), (63, 167, 255)
M = [(92, 318), (92, 148), (141.9, 148), (183.5, 269), (225.1, 148), (275, 148), (275, 318), (242, 318), (242, 190),
     (197.2, 318), (169.8, 318), (125, 190), (125, 318)]
T = [(290, 148), (427, 148), (427, 182), (375, 182), (375, 318), (341, 318), (341, 182), (290, 182)]
def bar(y0, y1, x0, x1):  # a stripe leaning right: 0.65 units across per unit up
    return [(x0 + 0.65 * (y1 - y0), y0), (x1 + 0.65 * (y1 - y0), y0), (x1, y1), (x0, y1)]
STRIPES = [(bar(351, 373, 117.35, 396.35), YELLOW), (bar(386, 408, 117.35, 305.35), RED), (bar(421, 443, 117.35, 225.35), BLUE)]

def gradient(n):
    img = Image.new('RGB', (n, n)); px = img.load()
    for y in range(n):
        for x in range(n):
            t = (x + y) / (2 * (n - 1)); half = t > 0.5
            c0, c1 = BG[half]; f = 2 * t - half
            px[x, y] = tuple(round(a + (b - a) * f) for a, b in zip(c0, c1))
    return img

def mark(draw, scale, ox=0, oy=0):
    p = lambda pts: [(ox + x * scale, oy + y * scale) for x, y in pts]
    draw.polygon(p(M), fill=WHITE); draw.polygon(p(T), fill=YELLOW)
    for pts, col in STRIPES: draw.polygon(p(pts), fill=col)

size, out = int(sys.argv[1]), sys.argv[2]
SS = 4  # drawn 4x larger, then scaled down, for smooth edges
if '--splash' in sys.argv:
    n = int(sys.argv[sys.argv.index('--splash') + 1]); big = Image.new('RGB', (n * SS // 4, n * SS // 4), (11, 19, 34))
    s = 1.4 * big.size[0] / n  # the mark (335 units wide, centred on 259.5, 295.5) about 470 px across a 2732 screen
    mark(ImageDraw.Draw(big), s, big.size[0] / 2 - 259.5 * s, big.size[1] / 2 - 295.5 * s)
    big.resize((n, n), Image.LANCZOS).save(out)
else:
    big = gradient(size * SS // 4).resize((size * SS, size * SS), Image.NEAREST)
    mark(ImageDraw.Draw(big), size * SS / 512)
    big.resize((size, size), Image.LANCZOS).save(out)
print(out)
