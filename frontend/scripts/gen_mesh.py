import random, math, sys, json

def gen(path, W=2400, H=2000, N=520, seed=11, min_d=58, link_r=235, k=3,
        line_a=(0.07,0.34), dot_r=(1.0,4.6), dot_a=(0.18,0.62), edge_bias=0.55):
    random.seed(seed)
    pts=[]
    tries=0
    while len(pts)<N and tries<N*400:
        tries+=1
        x=random.uniform(0,W); y=random.uniform(0,H)
        # density: stronger toward the top and toward the outer edges
        ny=y/H
        nx=x/W
        w=(1-0.42*ny**1.6)*(0.62+0.38*nx)
        if random.random()>w: continue
        if any((x-a)**2+(y-b)**2 < min_d*min_d for a,b in pts): continue
        pts.append((x,y))
    # neighbour lists
    links=set()
    for i,a in enumerate(pts):
        d=sorted(((math.dist(a,b),j) for j,b in enumerate(pts) if j!=i))[:k]
        for dist,j in d:
            if dist<=link_r:
                links.add((min(i,j),max(i,j)))
    # a few long filaments: chains that wander
    for _ in range(N//14):
        i=random.randrange(len(pts))
        for _ in range(random.randint(3,6)):
            a=pts[i]
            cand=sorted(((math.dist(a,b),j) for j,b in enumerate(pts) if j!=i and math.dist(a,b)<=link_r*1.35))[:6]
            if not cand: break
            j=random.choice(cand)[1]
            links.add((min(i,j),max(i,j))); i=j
    lines=[]
    for i,j in links:
        a,b=pts[i],pts[j]; d=math.dist(a,b)
        o=line_a[1]-(line_a[1]-line_a[0])*(d/(link_r*1.35))
        lines.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#0f9488" stroke-opacity="{max(line_a[0],o):.3f}" stroke-width="0.85"/>')
    dots=[]
    for (x,y) in pts:
        r=random.uniform(*dot_r)
        # bigger dots a little more opaque, like the reference
        t=(r-dot_r[0])/(dot_r[1]-dot_r[0])
        o=dot_a[0]+(dot_a[1]-dot_a[0])*t
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="#0f9488" fill-opacity="{o:.3f}"/>')
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">\n'
         '<g>\n'+"\n".join(lines)+'\n</g>\n<g>\n'+"\n".join(dots)+'\n</g>\n</svg>\n')
    open(path,'w').write(svg)
    return len(pts), len(links)

if __name__=='__main__':
    cfg=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
    print(gen(sys.argv[1], **cfg))
