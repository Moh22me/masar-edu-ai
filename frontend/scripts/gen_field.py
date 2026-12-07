import random, math, sys, json

def gen(path, W=1920, H=1200, N=520, seed=23, min_d=44, link_r=210, k=3, curve=0.18):
    random.seed(seed)
    pts=[]
    tries=0
    while len(pts)<N and tries<N*300:
        tries+=1
        x=random.uniform(0,W); y=random.uniform(0,H)
        ny=y/H; nx=x/W
        # denser at the top, still present across the whole width and well down the page
        w=(1-0.45*ny**1.5)*(0.72+0.28*nx)
        if random.random()>w: continue
        if any((x-a)**2+(y-b)**2<min_d*min_d for a,b in pts): continue
        pts.append((x,y))
    links=set()
    for i,a in enumerate(pts):
        for dist,j in sorted(((math.dist(a,b),j) for j,b in enumerate(pts) if j!=i))[:k]:
            if dist<=link_r: links.add((min(i,j),max(i,j)))
    for _ in range(N//12):
        i=random.randrange(len(pts))
        for _ in range(random.randint(3,7)):
            a=pts[i]
            cand=sorted(((math.dist(a,b),j) for j,b in enumerate(pts) if j!=i and math.dist(a,b)<=link_r*1.9))[:6]
            if not cand: break
            j=random.choice(cand)[1]
            links.add((min(i,j),max(i,j))); i=j
    paths=[]
    for i,j in links:
        a,b=pts[i],pts[j]; d=math.dist(a,b)
        o=0.26-0.14*(d/(link_r*1.9))
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
        dx,dy=b[0]-a[0],b[1]-a[1]
        nx,ny=-dy,dx
        n=math.hypot(nx,ny) or 1
        off=random.uniform(-curve,curve)*d
        cx,cy=mx+nx/n*off,my+ny/n*off
        paths.append(f'<path d="M{a[0]:.1f} {a[1]:.1f} Q{cx:.1f} {cy:.1f} {b[0]:.1f} {b[1]:.1f}" fill="none" stroke="#0f9488" stroke-opacity="{max(0.07,o):.3f}" stroke-width="0.8" stroke-linecap="round"/>')
    dots=[]
    for (x,y) in pts:
        r=random.choice([random.uniform(1.0,1.8)]*5+[random.uniform(1.9,2.8)]*3+[random.uniform(2.9,4.2)])
        o=0.20+0.38*((r-1.0)/3.2)
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="#0f9488" fill-opacity="{o:.3f}"/>')
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">\n'
         '<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">'
         '<stop offset="0%" stop-color="#fff" stop-opacity="0.6"/>'
         '<stop offset="28%" stop-color="#fff" stop-opacity="0.92"/>'
         '<stop offset="68%" stop-color="#fff" stop-opacity="0.78"/>'
         '<stop offset="100%" stop-color="#fff" stop-opacity="0.4"/></linearGradient>'
         f'<mask id="m"><rect x="0" y="0" width="{W}" height="{H}" fill="url(#fade)"/></mask></defs>\n'
         '<g mask="url(#m)">\n'+"\n".join(paths)+'\n'+"\n".join(dots)+'\n</g>\n</svg>\n')
    open(path,'w').write(svg)
    return len(pts), len(links)

if __name__=='__main__':
    cfg=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
    print(gen(sys.argv[1], **cfg))
