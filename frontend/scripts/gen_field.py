"""Seamless neural-mesh field tile for the light theme page background.

The tile repeats vertically (background-repeat: repeat-y), so every edge that
can meet itself (top/bottom) is generated on a torus: points are placed with
wrap-aware spacing and links that cross the seam are drawn as short segments
plus clipped copies, which makes the repeat invisible.

Horizontal edges are not tiled, so a mild left-to-right density bias is fine.
No internal fade mask: the page layer carries a CSS mask so the tone can follow
the real document height instead of a fixed tile.
"""
import random, math, sys, json


def gen(path, W=1920, H=2400, N=1040, seed=31, min_d=44, link_r=210, k=3, curve=0.18):
    random.seed(seed)

    def wrapdy(d):
        return d - H * round(d / H)

    pts = []
    cell = min_d
    gx_n = max(1, int(math.ceil(W / cell)))
    gy_n = max(1, int(math.ceil(H / cell)))
    grid = {}

    def near_pts(x, y, rad):
        out = []
        cx, cy = int(x // cell), int(y // cell)
        ry = int(math.ceil(rad / cell)) + 1
        for gy in range(cy - ry, cy + ry + 1):
            for gxi in range(cx - 2, cx + 3):
                key = (gxi % gx_n, gy % gy_n)
                out.extend(grid.get(key, ()))
        return out

    tries = 0
    while len(pts) < N and tries < N * 200:
        tries += 1
        x = random.uniform(0, W)
        y = random.uniform(0, H)
        nx = x / W
        w = 0.74 + 0.26 * nx  # a touch denser toward the right, like the mockup
        if random.random() > w:
            continue
        if any((x - a) ** 2 + wrapdy(y - b) ** 2 < min_d * min_d for a, b in near_pts(x, y, min_d)):
            continue
        pts.append((x, y))
        grid.setdefault((int(x // cell) % gx_n, int(y // cell) % gy_n), []).append((x, y))

    # index points for link search, wrap-aware in y
    lcell = link_r
    lgx = max(1, int(math.ceil(W / lcell)))
    lgy = max(1, int(math.ceil(H / lcell)))
    lgrid = {}
    for i, (x, y) in enumerate(pts):
        lgrid.setdefault((int(x // lcell) % lgx, int(y // lcell) % lgy), []).append(i)

    def neighbours(i, rad):
        x, y = pts[i]
        cx, cy = int(x // lcell), int(y // lcell)
        ry = int(math.ceil(rad / lcell)) + 1
        seen = set()
        for gy in range(cy - ry, cy + ry + 1):
            for gxi in range(cx - 2, cx + 3):
                for j in lgrid.get((gxi % lgx, gy % lgy), ()):
                    if j != i:
                        seen.add(j)
        return [(math.dist((x, 0), (pts[j][0], wrapdy(pts[j][1] - y))), j) for j in seen]

    links = set()
    for i in range(len(pts)):
        near = sorted(neighbours(i, link_r))[:k + 1]
        for dist, j in near:
            if dist <= link_r:
                links.add((min(i, j), max(i, j)))
    # long wandering filaments so the field has threads, not just a lattice
    for _ in range(N // 14):
        i = random.randrange(len(pts))
        for _ in range(random.randint(3, 7)):
            a = pts[i]
            cand = [c for c in neighbours(i, link_r * 1.9) if c[0] <= link_r * 1.9]
            cand.sort()
            if not cand:
                break
            j = random.choice(cand[:6])[1]
            links.add((min(i, j), max(i, j)))
            i = j

    def draw(a, b, o):
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx, dy = b[0] - a[0], b[1] - a[1]
        nx, ny = -dy, dx
        n = math.hypot(nx, ny) or 1
        off = random.uniform(-curve, curve) * d
        cx, cy = mx + nx / n * off, my + ny / n * off
        return (f'<path d="M{a[0]:.1f} {a[1]:.1f} Q{cx:.1f} {cy:.1f} {b[0]:.1f} {b[1]:.1f}" '
                f'fill="none" stroke="#0f9488" stroke-opacity="{o:.3f}" stroke-width="0.8" stroke-linecap="round"/>')

    paths = []
    for i, j in sorted(links):
        a, b = pts[i], pts[j]
        short = (b[0], a[1] + wrapdy(b[1] - a[1]))
        d = math.dist(a, short)
        o = max(0.07, 0.26 - 0.14 * (d / (link_r * 1.9)))
        for shift in (-H, 0, H):
            pa = (a[0], a[1] + shift)
            pb = (short[0], short[1] + shift)
            if max(pa[1], pb[1]) < -80 or min(pa[1], pb[1]) > H + 80:
                continue
            paths.append(draw(pa, pb, o))

    dots = []
    for (x, y) in pts:
        r = random.choice([random.uniform(1.0, 1.8)] * 5 + [random.uniform(1.9, 2.8)] * 3
                          + [random.uniform(2.9, 4.2)])
        o = 0.20 + 0.38 * ((r - 1.0) / 3.2)
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="#0f9488" fill-opacity="{o:.3f}"/>')

    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">\n'
           + "\n".join(paths) + "\n" + "\n".join(dots) + "\n</svg>\n")
    open(path, "w").write(svg)
    return len(pts), len(links), len(paths)


if __name__ == "__main__":
    cfg = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    print(gen(sys.argv[1], **cfg))
