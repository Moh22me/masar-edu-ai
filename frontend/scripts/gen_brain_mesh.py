import random, math, sys, json
from PIL import Image

def gen(out, src='public/brand/masar-brain.png', W=1600, H=1210, N=760, seed=7,
        min_d=26, link_r=95, k=3, thresh=58, curve=0.16):
    random.seed(seed)
    im=Image.open(src).convert('L').resize((W,H))
    px=im.load()
    def lum(x,y):
        xi,yi=int(x),int(y)
        if xi<0 or yi<0 or xi>=W or yi>=H: return 0
        return px[xi,yi]
    pts=[]
    tries=0
    while len(pts)<N and tries<N*260:
        tries+=1
        x=random.uniform(0,W-1); y=random.uniform(0,H-1)
        l=lum(x,y)
        if l<thresh: continue
        w=min(1.0,(l-thresh)/70.0+0.25)
        if random.random()>w: continue
        if any((x-a)**2+(y-b)**2<min_d*min_d for a,b in pts): continue
        pts.append((x,y))
    links=set()
    for i,a in enumerate(pts):
        near=sorted(((math.dist(a,b),j) for j,b in enumerate(pts) if j!=i))[:k+1]
        for dist,j in near:
            if dist<=link_r: links.add((min(i,j),max(i,j)))
    # long filaments along the brain surface
    for _ in range(N//10):
        i=random.randrange(len(pts))
        for _ in range(random.randint(4,8)):
            a=pts[i]
            cand=sorted(((math.dist(a,b),j) for j,b in enumerate(pts) if j!=i and math.dist(a,b)<=link_r*2.1))[:7]
            if not cand: break
            j=random.choice(cand)[1]
            links.add((min(i,j),max(i,j))); i=j
    paths=[]
    for i,j in links:
        a,b=pts[i],pts[j]; d=math.dist(a,b)
        t=d/(link_r*2.1)
        o=0.34-0.20*t
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
        dx,dy=b[0]-a[0],b[1]-a[1]
        nx,ny=-dy,dx
        n=math.hypot(nx,ny) or 1
        off=random.uniform(-curve,curve)*d
        cx,cy=mx+nx/n*off,my+ny/n*off
        paths.append(f'<path d="M{a[0]:.1f} {a[1]:.1f} Q{cx:.1f} {cy:.1f} {b[0]:.1f} {b[1]:.1f}" fill="none" stroke="#0f9488" stroke-opacity="{max(0.09,o):.3f}" stroke-width="{random.choice([0.7,0.85,1.0]):.2f}" stroke-linecap="round"/>')
    dots=[]
    for (x,y) in pts:
        r=random.choice([random.uniform(1.0,1.9)]*5+[random.uniform(2.0,3.1)]*3+[random.uniform(3.2,4.6)])
        t=(r-1.0)/3.6
        o=0.24+0.42*t
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="#0f9488" fill-opacity="{o:.3f}"/>')
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">\n'
         '<defs><radialGradient id="fade" cx="50%" cy="48%" r="56%">'
         '<stop offset="0%" stop-color="#fff" stop-opacity="1"/>'
         '<stop offset="62%" stop-color="#fff" stop-opacity="0.92"/>'
         '<stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>'
         f'<mask id="m"><rect x="0" y="0" width="{W}" height="{H}" fill="url(#fade)"/></mask></defs>\n'
         '<g mask="url(#m)">\n'+"\n".join(paths)+'\n</g>\n<g mask="url(#m)">\n'+"\n".join(dots)+'\n</g>\n</svg>\n')
    open(out,'w').write(svg)
    return len(pts), len(links)

if __name__=='__main__':
    cfg=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
    print(gen(sys.argv[1], **cfg))
