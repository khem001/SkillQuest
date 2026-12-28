"""Build an ORIGINAL cafe owner asset with Blender, then export and render it.
Run: blender -b -t 4 --python-exit-code 1 --python tools/blender/build_owner.py -- out/owner
No paid API, downloaded assets, or interactive Blender session required.
"""
import bpy, math, sys, json
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index("--")+1]).resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def mat(name,c,rough=.65):
    m=bpy.data.materials.new(name); m.diffuse_color=(*c,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
    return m
skin=mat('Peach skin',(.85,.49,.31));hair=mat('Chestnut',(.12,.041,.019),.52);strand=mat('Chestnut highlight',(.18,.068,.028),.56)
cream=mat('Oat linen',(.88,.75,.56));apron=mat('Coffee canvas',(.30,.14,.074));pocket=mat('Pocket',(.40,.215,.115))
shoe=mat('Leather',(.105,.048,.037));dark=mat('Eye outline',(.035,.016,.023));iris=mat('Amber iris',(.23,.082,.032),.35);white=mat('Eye highlights',(.98,.96,.89),.3);blush=mat('Cheek rose',(.77,.36,.28));gold=mat('Butter yellow ribbon',(.95,.57,.12));mouth=mat('Smile',(.32,.064,.055));button=mat('Brass',(.69,.43,.16),.42)
def assign(o,n,m):
    o.name=n;o.data.materials.append(m)
    if o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    return o
def ell(n,l,s,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=l);o=bpy.context.object;o.scale=s
    return assign(o,n,m)
def bevelbox(n,l,s,m,rad=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l);o=bpy.context.object;o.dimensions=s
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);mod=o.modifiers.new('Rounded seams','BEVEL');mod.width=rad;mod.segments=3
    bpy.ops.object.modifier_apply(modifier=mod.name);return assign(o,n,m)
def tube(n,pts,radii,m,depth=.1):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.resolution_u=16;c.bevel_depth=depth;c.bevel_resolution=4;c.use_fill_caps=True
    spl=c.splines.new('BEZIER');spl.bezier_points.add(len(pts)-1)
    for p,v,r in zip(spl.bezier_points,pts,radii):p.co=v;p.handle_left_type='AUTO';p.handle_right_type='AUTO';p.radius=r
    o=bpy.data.objects.new(n,c);scene.collection.objects.link(o);o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.select_set(False)
    return o
# Model faces toward Blender -Y; glTF export faces +Z.
# A stylized silhouette, asymmetrical sculpted locks and carefully placed face details.
for side in (-1,1):
    x=side*.15
    ell('Trouser leg',(x,0,.32),(.115,.115,.235),apron)
    ell('Rounded shoe',(x,-.065,.115),(.14,.205,.115),shoe)
    ell('Sole',(x,-.065,.062),(.145,.211,.043),pocket)
ell('Torso',(0,0,.70),(.31,.21,.34),cream)
# Dress apron wraps around the waist with a continuous flared silhouette.
bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=.36,radius2=.245,depth=.34,location=(0,0,.51))
skirt=bpy.context.object;skirt.scale.y=.76;assign(skirt,'Flared apron skirt',apron)
mod=skirt.modifiers.new('Soft hem','BEVEL');mod.width=.045;mod.segments=4;bpy.ops.object.modifier_apply(modifier=mod.name)
for side in (-1,1):
    tube('Apron rear cross strap',[(side*.13,.015,1.01),(side*.10,.183,.90),(-side*.11,.19,.70)],[.85,1,.85],apron,.025)
tube('Waist sash',[(-.24,.0,.69),(0,.208,.69),(.24,0,.69)],[1,1,1],pocket,.037)
ell('Waist bow knot',(0,.218,.69),(.049,.035,.044),pocket)
for side in (-1,1):
    b=ell('Waist bow loop',(side*.085,.22,.70),(.084,.033,.047),pocket);b.rotation_euler.y=side*.25
bevelbox('Apron bib',(0,-.195,.77),(.40,.075,.36),apron,.055)
bevelbox('Pocket',(0,-.239,.61),(.22,.035,.13),pocket,.025)
tube('Pocket seam',[(-.085,-.261,.65),(0,-.265,.64),(.085,-.261,.65)],[1,1,1],cream,.006)
for side in (-1,1):
    x=side*.13
    tube('Apron strap',[(x,-.22,.83),(x,-.185,.99),(x,.015,1.01)],[1,1,.9],apron,.029)
    ell('Apron clasp',(x,-.25,.87),(.024,.013,.024),button)
    ell('Sleeve',(side*.29,0,.88),(.13,.125,.14),cream)
    tube('Arm',[(side*.30,0,.85),(side*.38,-.012,.71),(side*.40,-.085,.56)],[1,.9,.78],skin,.092)
    ell('Hand',(side*.40,-.09,.54),(.10,.08,.105),skin)
    ell('Thumb',(side*.34,-.14,.56),(.044,.044,.058),skin)
ell('Neck',(0,0,1.02),(.095,.09,.12),skin)
head=ell('Face sculpt',(0,-.005,1.43),(.437,.371,.438),skin)
# Soften chin and enhance cheek silhouette by modifying the local sphere coordinates.
for v in head.data.vertices:
    z=v.co.z
    if z<-.35:v.co.x*=1-.15*(abs(z)-.35)
    v.co.x*=1+.055*math.exp(-((z+.12)*4)**2)
for side in (-1,1):
    ell('Ear',(side*.416,0,1.43),(.091,.072,.104),skin)
    ell('Ear inset',(side*.446,-.043,1.43),(.035,.018,.054),blush)
# Hair cap, swept curved locks, distinct crown and bun.
# Single continuous scalp shell: front hairline above eyes, low nape at back.
verts=[]; faces=[]; n=64; rings=32
for j in range(rings+1):
    for i in range(n):
        a=math.tau*i/n
        front=(1+math.cos(a))/2
        end=2.19-.99*front**2.3+.035*math.sin(3*a)
        t=.008+(end-.008)*j/rings
        verts.append((.456*math.sin(t)*math.sin(a),.012-.385*math.sin(t)*math.cos(a),1.43+.46*math.cos(t)))
        if j<rings:
            k=j*n+i; b=j*n+(i+1)%n
            faces.append((k,k+n,b+n,b))
mesh=bpy.data.meshes.new('Continuous scalp mesh');mesh.from_pydata(verts,[],faces);mesh.update()
scalp=bpy.data.objects.new('Continuous sculpted hair cap',mesh);scene.collection.objects.link(scalp);assign(scalp,'Continuous sculpted hair cap',hair)
bpy.ops.object.select_all(action='DESELECT');scalp.select_set(True);bpy.context.view_layer.objects.active=scalp
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
mod=scalp.modifiers.new('Scalp thickness','SOLIDIFY');mod.thickness=.014;bpy.ops.object.modifier_apply(modifier=mod.name)
for i in range(7):
    x=-.34+i*.107; end=x+(.10 if x>-.12 else -.04)
    # Side-swept fringe, alternating lengths with flatter broad locks.
    h=1.62+(.10 if i<2 else .018*(i-2))
    tube('Swept fringe %02d'%i,[(-.16,.008,1.865),(x-.06,-.18,1.79),(x,-.295,1.70),(end,-.34,h)],[.45,.88,.68,.008],hair if i%4 else strand,.107)
for side in (-1,1):
    tube('Side lock',[(side*.22,.02,1.80),(side*.40,-.045,1.64),(side*.43,-.02,1.43),(side*.36,.01,1.29)],[.5,1,.87,.03],hair,.10)
    tube('Hair sheen',[(side*.10,.07,1.88),(side*.27,.19,1.75),(side*.34,.27,1.56)],[.2,1,.05],strand,.018)
ell('Bun',(0,.15,1.94),(.24,.223,.21),hair)
for i in range(5):
    a=i*math.tau/5
    tube('Bun swirl',[(.06*math.cos(a),.15+.06*math.sin(a),2.12),(.17*math.cos(a),.15+.17*math.sin(a),2.04),(.20*math.cos(a+.25),.15+.20*math.sin(a+.25),1.94)],[.1,1,.1],strand,.019)
for side in (-1,1):
    b=ell('Ribbon bow',(side*.095,-.052,1.96),(.12,.05,.068),gold);b.rotation_euler.y=side*.35
    b=bevelbox('Ribbon tail',(side*.065,-.064,1.875),(.07,.034,.135),gold,.015);b.rotation_euler.y=side*.30
ell('Ribbon knot',(0,-.09,1.96),(.044,.035,.047),gold)
# Layered eyes and highlights; mouth and brows follow facial curvature.
for side in (-1,1):
    x=side*.147
    eye=ell('Eye white',(x,-.343,1.445),(.079,.015,.096),white);eye.rotation_euler.z=side*.18
    ell('Iris',(x,-.355,1.444),(.056,.011,.073),iris)
    ell('Pupil',(x,-.366,1.447),(.034,.008,.050),dark)
    ell('Catchlight',(x-.016,-.376,1.477),(.019,.006,.024),white)
    ell('Small catchlight',(x+.019,-.376,1.416),(.008,.006,.011),white)
    tube('Upper eyelid',[(x-.078,-.345,1.454),(x-.052,-.367,1.532),(x+.012,-.372,1.548),(x+.072,-.348,1.48)],[.35,1,.9,.4],dark,.012)
    tube('Brow',[(x-.063,-.32,1.575),(x,-.35,1.595),(x+.06,-.32,1.58)],[.4,1,.5],hair,.014)
    ell('Blush',(side*.25,-.298,1.347),(.058,.009,.031),blush)
ell('Nose',(0,-.376,1.35),(.043,.044,.043),skin)
tube('Smile',[(-.060,-.340,1.278),(0,-.355,1.252),(.060,-.340,1.278)],[.55,1,.55],mouth,.013)
# ---- AI Artist: targeted, reversible edit stage ----
# The baseline is preserved, and the patch opens that exact generated .blend.
# No mesh outside the selected hair group may change.
import hashlib, struct, bmesh
from mathutils.bvhtree import BVHTree
def mesh_fingerprint(obj):
    h=hashlib.sha256()
    for row in obj.matrix_world:
        for v in row:h.update(struct.pack('<f',v))
    for v in obj.data.vertices:h.update(struct.pack('<3f',*v.co))
    for p in obj.data.polygons:
        h.update(struct.pack('<I',len(p.vertices)))
        for i in p.vertices:h.update(struct.pack('<I',i))
    for m in obj.data.materials:h.update((m.name if m else '').encode())
    return h.hexdigest()
def matches(obj,prefixes):
    return obj.type=='MESH' and any(obj.name.startswith(p) for p in prefixes)
def snapshot_except(prefixes):
    bpy.context.view_layer.update()
    return {o.name:mesh_fingerprint(o) for o in bpy.context.scene.objects if o.type=='MESH' and not matches(o,prefixes)}
def remove_region(prefixes):
    found=[o for o in bpy.context.scene.objects if matches(o,prefixes)]
    names=[o.name for o in found]
    for o in found:bpy.data.objects.remove(o,do_unlink=True)
    return names
def bvh_for(obj):
    verts=[obj.matrix_world@v.co for v in obj.data.vertices]
    return BVHTree.FromPolygons(verts,[tuple(p.vertices) for p in obj.data.polygons])
def topology(obj):
    bm=bmesh.new();bm.from_mesh(obj.data)
    result={'vertices':len(bm.verts),'edges':len(bm.edges),'faces':len(bm.faces),
            'nonmanifold_edges':sum(not e.is_manifold for e in bm.edges),
            'degenerate_faces':sum(f.calc_area()<1e-10 for f in bm.faces)}
    bm.free();return result
def sculpt_hair_region():
    # A single closed, smooth sculpted shell, derived from the actual face dimensions.
    # The front hairline and swept ridges are continuous surface features, not separate cylinders.
    face=bpy.data.objects['Face sculpt']
    material=bpy.data.materials['Chestnut']
    n=112; rows=52; verts=[]; polys=[]
    def surface(a,t,u,inner):
        z=math.cos(t);sin=math.sin(t)
        x=sin*math.sin(a);y=-sin*math.cos(a)
        cheek=1+.055*math.exp(-((z+.12)*4)**2)
        chin=1-.15*(abs(z)-.35) if z<-.35 else 1
        p=Vector((x*.437*cheek*chin,-.005+y*.371,1.43+z*.438))
        radial=Vector((x,y,z)).normalized()
        front=(1+math.cos(a))/2
        # Varying groove phase produces large, flowing locks with a swept direction.
        phase=6*a+2.3*u+1.1*math.sin(a+u*2.2)
        ridge=(.5+.5*math.cos(phase))**2
        taper=math.sin(math.pi*u)**.72 if 0<u<1 else 0
        offset=.033+.020*taper+.039*ridge*taper
        offset+=.012*front*math.sin(math.pi*u)
        if inner:offset-=.015
        return p+radial*offset
    # Each shell is a pole plus concentric rings. A closed rim joins both layers.
    count=1+rows*n
    for inner in (False,True):
        verts.append(tuple(surface(0,0,0,inner)))
        for j in range(1,rows+1):
            u=j/rows
            for i in range(n):
                a=math.tau*i/n
                front=(1+math.cos(a))/2
                # Side part and soft asymmetric scallops along a clean hairline.
                end=2.18-1.06*front**1.55+.085*math.sin(2*a+.55)*front**3+.020*math.cos(6*a+.8)
                verts.append(tuple(surface(a,u*end,u,inner)))
        base=0 if not inner else count
        for i in range(n):
            polys.append((base,base+1+i,base+1+(i+1)%n))
        for j in range(rows-1):
            for i in range(n):
                k=base+1+j*n+i;b=base+1+j*n+(i+1)%n
                polys.append((k,k+n,b+n,b))
    rim=1+(rows-1)*n
    for i in range(n):
        a=rim+i;b=rim+(i+1)%n
        polys.append((a,b,b+count,a+count))
    data=bpy.data.meshes.new('Hair C continuous double shell');data.from_pydata(verts,[],polys);data.update()
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new('ArtistC sculpted swept hair',data);bpy.context.scene.collection.objects.link(obj)
    data.materials.append(material)
    for f in data.polygons:f.use_smooth=True
    bpy.context.view_layer.update()
    # Validate all scalp vertices against the head, not against its bounding box.
    tree=bvh_for(face);dist=[]
    for v in obj.data.vertices:
        p=obj.matrix_world@v.co;co,no,idx,d=tree.find_nearest(p)
        if co is not None:dist.append((p-co).dot(no))
    topo=topology(obj)
    qa={'scalp_topology':topo,'face_clearance_min':round(min(dist),6),
        'face_intrusion_vertices':sum(d<-.002 for d in dist),'sampled_vertices':len(dist)}
    assert topo['nonmanifold_edges']==0 and topo['degenerate_faces']==0,qa
    assert qa['face_intrusion_vertices']==0,qa
    return qa

# Checkpoint and reload preserve a recoverable Revision B.
base_path=out/'owner-base-b.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(base_path))
bpy.ops.wm.open_mainfile(filepath=str(base_path))
scene=bpy.context.scene
region=('Continuous sculpted hair cap','Swept fringe','Side lock','Hair sheen')
before=snapshot_except(region)
removed=remove_region(region)
assert len(removed)>=10,removed
qa=sculpt_hair_region()
# New mesh is excluded from protected regions; existing face, clothing, bun and accessories remain exact.
after=snapshot_except(region+('ArtistC sculpted swept hair',))
changed=sorted(n for n in before if after.get(n)!=before[n])
added=sorted(set(after)-set(before))
assert not changed and not added,{'changed':changed,'unexpected_added':added}
qa.update({'revision':'owner-c','base_revision':'owner-b','edit_region':'scalp/fringe/side hair only','removed_meshes':removed,'protected_meshes':len(before),'protected_changed':changed,'unexpected_added':added,'visual_review':'Required; mesh checks do not establish artistic quality','limitations':['Face-clearance test covers sculpted scalp versus face only','Other intentional mesh overlaps and rig not assessed']})
(out/'artist-qa.json').write_text(json.dumps(qa,indent=2))
print('ARTIST_QA',json.dumps(qa))


# ---- Revision D: preserve C and refine only the scalp/fringe ----
# C's render shows a helmet-like silhouette and partly concealed brows/ears.
# Keep the same character, bun, ribbon and facial features; sculpt a directional
# asymmetrical hairline with broad tapered locks and a subtle secondary flow.
(out/'artist-qa-c.json').write_text(json.dumps(qa,indent=2))
base_c=out/'owner-base-c.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(base_c))
bpy.ops.wm.open_mainfile(filepath=str(base_c))
scene=bpy.context.scene
c_region=('ArtistC sculpted swept hair',)
protected_c=snapshot_except(c_region)
assert len(remove_region(c_region))==1
face=bpy.data.objects['Face sculpt']
face_tree=bvh_for(face)
features={o.name:bvh_for(o) for o in scene.objects
          if o.type=='MESH' and o.name.startswith(('Ear','Brow','Eye white','Iris','Pupil','Upper eyelid','Catchlight','Small catchlight'))}
assert features and len(protected_c)>0

def smoothstep(x):
    x=max(0.,min(1.,x))
    return x*x*(3.-2.*x)

def build_d_hair(lift):
    n=160; rows=72; vertices=[]; polygons=[]
    count=1+n*rows
    def surface(a,t,u,inner):
        z=math.cos(t); sn=math.sin(t)
        x=sn*math.sin(a); y=-sn*math.cos(a)
        cheek=1+.055*math.exp(-((z+.12)*4)**2)
        chin=1-.15*(abs(z)-.35) if z<-.35 else 1
        p=Vector((x*.437*cheek*chin,-.005+y*.371,1.43+z*.438))
        normal=Vector((x,y,z)).normalized()
        front=smoothstep((math.cos(a)+.15)/1.15)
        # Flow from an off-centre part into wider left/right sweeping locks.
        phase=7*a-2.7*u+1.25*math.sin(a+.75*u)
        broad=(.5+.5*math.cos(phase))**1.6
        fine=(.5+.5*math.cos(2*phase+.45))**2
        root=smoothstep(u/.16)
        tip=1-smoothstep((u-.73)/.27)
        body=root*tip
        # Lower inner layer follows head clearance; exterior has broad volume
        # and a gently feathered edge instead of a hard, uniform helmet rim.
        base=.021+.005*root
        thickness=.018+.020*body+.038*broad*body+.005*fine*body
        thickness+=.007*front*body
        thickness*=1-.40*smoothstep((u-.83)/.17)
        offset=base if inner else base+thickness
        return p+normal*offset
    for inner in (False,True):
        vertices.append(tuple(surface(0,0,0,inner)))
        for j in range(1,rows+1):
            u=j/rows
            for i in range(n):
                a=math.tau*i/n
                ca=math.cos(a); sa=math.sin(a)
                rear=smoothstep((-ca-.08)/.92)
                front=smoothstep((ca+.10)/1.10)
                # Front is above the brow, sides open above the ears, nape
                # remains long behind. Unequal scallops indicate individual locks.
                end=1.10+.13*abs(sa)+.98*rear
                end+=front*(.052*math.cos(7*a+.4)+.045*math.sin(2*a-.7))
                end-=.085*front*math.exp(-((math.atan2(sa,ca)+.36)/.22)**2)
                end-=lift*(1-rear)
                vertices.append(tuple(surface(a,u*end,u,inner)))
        base=0 if not inner else count
        for i in range(n):
            polygons.append((base,base+1+i,base+1+(i+1)%n))
        for j in range(rows-1):
            for i in range(n):
                k=base+1+j*n+i; b=base+1+j*n+(i+1)%n
                polygons.append((k,k+n,b+n,b))
    rim=1+(rows-1)*n
    for i in range(n):
        a=rim+i;b=rim+(i+1)%n
        polygons.append((a,b,b+count,a+count))
    data=bpy.data.meshes.new('Hair D swept sculpted double shell')
    data.from_pydata(vertices,[],polygons);data.update()
    bm=bmesh.new();bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new('ArtistD sculpted swept hair',data)
    scene.collection.objects.link(obj)
    data.materials.append(bpy.data.materials['Chestnut'])
    for poly in data.polygons:poly.use_smooth=True
    bpy.context.view_layer.update()
    return obj

attempts=[]
for lift in (0.,.045,.09,.135,.18):
    obj=build_d_hair(lift)
    tree=bvh_for(obj)
    distances=[]
    for v in obj.data.vertices:
        p=obj.matrix_world@v.co
        co,no,idx,d=face_tree.find_nearest(p)
        if co is not None:distances.append((p-co).dot(no))
    topo=topology(obj)
    collisions={name:len(tree.overlap(other)) for name,other in features.items()}
    collisions={k:v for k,v in collisions.items() if v}
    metrics={'lift_radians':lift,'topology':topo,'face_clearance_min':round(min(distances),6),
             'face_intrusion_vertices':sum(d<-.002 for d in distances),
             'face_triangle_overlap_pairs':len(tree.overlap(face_tree)),
             'feature_triangle_overlap_pairs':collisions,'sampled_vertices':len(distances)}
    attempts.append(metrics)
    if (not topo['nonmanifold_edges'] and not topo['degenerate_faces']
        and min(distances)>.005 and not metrics['face_triangle_overlap_pairs']
        and not collisions):
        break
    mesh_data=obj.data
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.meshes.remove(mesh_data)
else:
    raise RuntimeError('D hair failed protected feature clearance: '+json.dumps(attempts))
after_d=snapshot_except(('ArtistD sculpted swept hair',))
changed=sorted(n for n in protected_c if after_d.get(n)!=protected_c[n])
added=sorted(set(after_d)-set(protected_c))
assert not changed and not added,{'changed':changed,'unexpected_added':added}
qa={'revision':'owner-d','base_revision':'owner-c','edit_region':'scalp/fringe only; bun and ribbon preserved',
    'protected_meshes':len(protected_c),'protected_changed':changed,'unexpected_added':added,
    'protected_feature_meshes':sorted(features),'selected':metrics,'attempts':attempts,
    'visual_review':'Required; geometry checks do not establish reference likeness',
    'limitations':['Static pose only; no rig or animation approval','Intentional bun/ribbon junction not collision-gated']}
(out/'artist-qa.json').write_text(json.dumps(qa,indent=2))
print('ARTIST_D_QA',json.dumps(qa))


# ---- Revision E: surface-conforming facial details, preserve D hair and body ----
(out/'artist-qa-d.json').write_text(json.dumps(qa,indent=2))
base_d=out/'owner-base-d.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(base_d))
bpy.ops.wm.open_mainfile(filepath=str(base_d))
scene=bpy.context.scene
face_region=('Eye white','Iris','Pupil','Catchlight','Small catchlight','Upper eyelid','Brow','Blush','Smile')
protected_d=snapshot_except(face_region)
removed_e=remove_region(face_region)
assert len(removed_e)==17,removed_e
face=bpy.data.objects['Face sculpt']
face_tree=bvh_for(face)
hair_tree=bvh_for(bpy.data.objects['ArtistD sculpted swept hair'])
# Raycast against the actual sculpted head, not a generic ellipsoid.
def face_surface(x,z,depth):
    hit,normal,idx,d=face_tree.ray_cast(Vector((x,-2,z)),Vector((0,1,0)))
    if hit is None:raise RuntimeError('Face patch outside head: '+str((x,z)))
    return Vector((x,hit.y-depth,z))
def patch_e(name,cx,cz,rx,rz,base,thick,material,shape='oval',bend=0.,tilt=0.,gradient=False):
    n=80; rings=12; count=1+n*rings
    verts=[]; faces=[]; weights=[]
    for front in (True,False):
        def point(theta,r):
            ux=r*math.cos(theta); uz=r*math.sin(theta)
            x=rx*ux
            # Almond contour; rounded corners rather than stacked spherical beads.
            z=rz*uz*(1-.27*abs(ux) if shape=='almond' else 1)
            z+=bend*(1-ux*ux)+tilt*ux
            depth=base+(thick*(.60+.40*(1-r*r)) if front else 0)
            return tuple(face_surface(cx+x,cz+z,depth))
        verts.append(point(0,0));weights.append(1.)
        for j in range(1,rings+1):
            r=j/rings
            for i in range(n):
                verts.append(point(math.tau*i/n,r))
                weights.append((1-r*r)**2)
        b=0 if front else count
        for i in range(n):faces.append((b,b+1+i,b+1+(i+1)%n))
        for j in range(rings-1):
            for i in range(n):
                a=b+1+j*n+i; c=b+1+j*n+(i+1)%n
                faces.append((a,a+n,c+n,c))
    rim=1+(rings-1)*n
    for i in range(n):
        a=rim+i;b=rim+(i+1)%n
        faces.append((a,b,b+count,a+count))
    data=bpy.data.meshes.new(name+' surface');data.from_pydata(verts,[],faces);data.update()
    # Recalculate orientation before assigning optional vertex colours.
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new('ArtistE '+name,data);scene.collection.objects.link(obj)
    data.materials.append(material)
    for p in data.polygons:p.use_smooth=True
    if gradient:
        col=data.color_attributes.new(name='CheekTint',type='FLOAT_COLOR',domain='POINT')
        skin_col=(.85,.49,.31);rose_col=(.84,.33,.27)
        for i,w in enumerate(weights):
            col.data[i].color=(*[a+(b-a)*w for a,b in zip(skin_col,rose_col)],1)
        data.color_attributes.active_color=col
    bpy.context.view_layer.update()
    return obj

# New materials only: no changes to shared hair/skin/clothing materials.
outline=mat('E soft espresso eyeliner',(.060,.024,.020),.73)
sclera=mat('E warm ivory sclera',(.94,.89,.81),.57)
iris_e=mat('E amber iris',(.25,.105,.038),.50)
pupil_e=mat('E soft pupil',(.040,.021,.016),.50)
glint=mat('E warm catchlight',(.98,.96,.89),.48)
brow_e=mat('E cocoa eyebrow',(.17,.073,.035),.78)
lip_e=mat('E warm smile',(.43,.10,.080),.70)
cheek_e=mat('E cheek tint',(.85,.49,.31),.65)
nodes=cheek_e.node_tree.nodes
col_node=nodes.new('ShaderNodeVertexColor');col_node.layer_name='CheekTint'
cheek_e.node_tree.links.new(col_node.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
for side in (-1,1):
    label=' L' if side<0 else ' R'
    x=side*.147
    # Thin nested surfaces sit on the actual facial curvature. Their intentional
    # overlaps build a single graphic eye, with a slightly heavier upper rim.
    patch_e('Eye contour'+label,x,1.449,.092,.101,.005,.004,outline,'almond',tilt=side*.006)
    patch_e('Sclera'+label,x,1.445,.084,.090,.010,.004,sclera,'almond',tilt=side*.006)
    ix=x-side*.004
    patch_e('Iris'+label,ix,1.447,.055,.070,.015,.004,iris_e)
    patch_e('Pupil'+label,ix,1.448,.032,.048,.020,.004,pupil_e)
    patch_e('Catchlight'+label,ix-.012,1.470,.013,.017,.025,.002,glint)
    patch_e('Small catchlight'+label,ix+.013,1.428,.006,.008,.025,.002,glint)
    # Tapered curved brows rather than thick tubes.
    patch_e('Brow'+label,x,1.578,.066,.009,.005,.003,brow_e,'almond',bend=.018,tilt=side*-.004)
    # Very shallow colour-gradient patches: no protruding cheek beads.
    patch_e('Cheek'+label,side*.248,1.347,.057,.028,.004,.002,cheek_e,gradient=True)
patch_e('Smile',0,1.266,.063,.011,.005,.003,lip_e,'almond',bend=-.018)

after_e=snapshot_except(('ArtistE ',))
changed=sorted(n for n in protected_d if after_e.get(n)!=protected_d[n])
added=sorted(set(after_e)-set(protected_d))
assert not changed and not added,{'changed':changed,'unexpected_added':added}
feature_qa={}
for obj in scene.objects:
    if not obj.name.startswith('ArtistE '):continue
    tree=bvh_for(obj);topo=topology(obj)
    distances=[]
    for v in obj.data.vertices:
        p=obj.matrix_world@v.co
        co,no,idx,d=face_tree.find_nearest(p)
        if co is not None:distances.append((p-co).dot(no))
    check={'topology':topo,'face_clearance_min':round(min(distances),6),
           'face_intrusion_vertices':sum(d<-.0005 for d in distances),
           'face_overlap_pairs':len(tree.overlap(face_tree)),
           'hair_overlap_pairs':len(tree.overlap(hair_tree))}
    feature_qa[obj.name]=check
    assert not topo['nonmanifold_edges'] and not topo['degenerate_faces'],check
    assert not check['face_intrusion_vertices'] and not check['face_overlap_pairs'] and not check['hair_overlap_pairs'],(obj.name,check)
assert len(feature_qa)==17,feature_qa.keys()
qa={'revision':'owner-e','base_revision':'owner-d','edit_region':'eyes, brows, cheeks and smile only',
    'protected_meshes':len(protected_d),'protected_changed':changed,'unexpected_added':added,
    'removed_meshes':removed_e,'features':feature_qa,'visual_review':'Required; inspect front and oblique face renders',
    'limitations':['Static face detail surfaces; no expression rig','Eye layer overlap is intentional','Reference likeness and in-game scale not yet approved']}
(out/'artist-qa.json').write_text(json.dumps(qa,indent=2))
print('ARTIST_E_QA',json.dumps(qa))


# ---- Revision F: continuous arm/wrist/hand surfaces, preserve E ----
# Work from an E checkpoint, not from redesigned proportions or a new character.
(out/'artist-qa-e.json').write_text(json.dumps(qa,indent=2))
base_e=out/'owner-base-e.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(base_e))
bpy.ops.wm.open_mainfile(filepath=str(base_e))
scene=bpy.context.scene
arm_region=('Arm','Hand','Thumb')
protected_e=snapshot_except(arm_region)
old_arms=[o for o in scene.objects if matches(o,arm_region)]
assert len(old_arms)==6,[o.name for o in old_arms]
def bounds_world(objects):
    points=[o.matrix_world@v.co for o in objects for v in o.data.vertices]
    return [[min(p[i] for p in points),max(p[i] for p in points)] for i in range(3)]
def component_metrics(obj):
    bm=bmesh.new();bm.from_mesh(obj.data)
    unseen=set(bm.verts);sizes=[]
    while unseen:
        start=unseen.pop();stack=[start];count=0
        while stack:
            v=stack.pop();count+=1
            for edge in v.link_edges:
                n=edge.other_vert(v)
                if n in unseen:unseen.remove(n);stack.append(n)
        sizes.append(count)
    volume=abs(bm.calc_volume(signed=True))
    bm.free()
    return {'components':len(sizes),'component_sizes':sorted(sizes,reverse=True),'volume':round(volume,8)}

# Blender's automatic suffixes do not encode anatomical side. Resolve all
# source objects by role and world-space geometry before any destructive edits.
bpy.context.view_layer.update()
def spatial_side(obj):
    bounds=bounds_world([obj])
    lo,hi=bounds[0]
    assert lo>0 or hi<0,{'ambiguous_side':obj.name,'bounds':bounds}
    return -1 if hi<0 else 1

source_groups={}
source_manifest={}
for side in (-1,1):
    group=[]
    for role in ('Arm','Hand','Thumb','Sleeve'):
        candidates=[o for o in scene.objects if o.type=='MESH'
                    and o.name.split('.')[0]==role and spatial_side(o)==side]
        assert len(candidates)==1,{'role':role,'side':side,'matches':[o.name for o in candidates]}
        group.append(candidates[0])
    source_groups[side]=group
    label='L' if side<0 else 'R'
    source_manifest[label]={role:{'name':o.name,'world_bounds':bounds_world([o])}
                            for role,o in zip(('Arm','Hand','Thumb','Sleeve'),group)}
print('ARTIST_F_SOURCE_MAP',json.dumps(source_manifest),flush=True)

arm_qa={};new_arms=[]
for side in (-1,1):
    group=source_groups[side][:3]
    sleeve=source_groups[side][3]
    label='L' if side<0 else 'R'
    old_bounds=bounds_world(group)
    assert all(spatial_side(o)==side for o in group+[sleeve])
    # Preserve the authored pose. Taper the oversized mitten gently and
    # retain the thumb as part of the same volume instead of a glued-on bead.
    hand=group[1];thumb=group[2]
    hand.scale.x*=.91;hand.scale.y*=.96
    thumb.scale.x*=.90;thumb.scale.y*=.92
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')
    for o in group:o.select_set(True)
    bpy.context.view_layer.objects.active=group[0]
    bpy.ops.object.join()
    arm=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    arm.name='ArtistF continuous arm '+label
    arm.data.name='F arm wrist hand '+label
    arm.data.remesh_voxel_size=.0055
    if hasattr(arm.data,'use_remesh_preserve_volume'):
        arm.data.use_remesh_preserve_volume=True
    bpy.ops.object.voxel_remesh()
    # Smooth the union junctions without erasing the stylized silhouette.
    smooth=arm.modifiers.new('Sculpted wrist and thumb blend','SMOOTH')
    smooth.factor=.45;smooth.iterations=5
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    # All of the arm, palm and thumb use the same skin material.
    arm.data.materials.clear();arm.data.materials.append(bpy.data.materials['Peach skin'])
    for poly in arm.data.polygons:
        poly.material_index=0;poly.use_smooth=True
    bpy.context.view_layer.update()
    top=topology(arm);comp=component_metrics(arm)
    new_bounds=bounds_world([arm])
    assert spatial_side(arm)==side,{'wrong_side':label,'bounds':new_bounds}
    sleeve_contact=len(bvh_for(arm).overlap(bvh_for(sleeve)))
    delta=max(abs(a-b) for old,new in zip(old_bounds,new_bounds) for a,b in zip(old,new))
    check={'topology':top,'component_metrics':comp,'old_bounds':old_bounds,'new_bounds':new_bounds,
           'max_bounds_delta':round(delta,6),'sleeve_overlap_pairs':sleeve_contact}
    arm_qa[label]=check
    assert comp['components']==1 and comp['volume']>0,check
    assert top['nonmanifold_edges']==0 and top['degenerate_faces']==0,check
    assert delta<.045 and sleeve_contact>0,check
    new_arms.append(arm)
assert not bvh_for(new_arms[0]).overlap(bvh_for(new_arms[1]))
after_f=snapshot_except(('ArtistF ',))
changed=sorted(n for n in protected_e if after_f.get(n)!=protected_e[n])
added=sorted(set(after_f)-set(protected_e))
assert not changed and not added,{'changed':changed,'unexpected_added':added}
qa={'revision':'owner-f','base_revision':'owner-e','edit_region':'arms, wrists, palms and thumbs only',
    'protected_meshes':len(protected_e),'protected_changed':changed,'unexpected_added':added,
    'source_groups':source_manifest,'arms':arm_qa,'visual_review':'Required: inspect full body and close-up hands',
    'limitations':['Static arm union; no skinning or finger articulation yet',
                   'Sleeve intersections are intentional attachments',
                   'Clothing, head proportions and in-game performance not changed']}
(out/'artist-qa.json').write_text(json.dumps(qa,indent=2))
print('ARTIST_F_QA',json.dumps(qa))


# ---- Revision G: tailored cloth apron and pocket, preserve F ----
(out/'artist-qa-f.json').write_text(json.dumps(qa,indent=2))
base_f=out/'owner-base-f.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(base_f))
bpy.ops.wm.open_mainfile(filepath=str(base_f))
scene=bpy.context.scene
garment_region=('Apron bib','Pocket','Apron clasp')
protected_f=snapshot_except(garment_region)
old_g=remove_region(('Apron bib','Pocket'))
assert len(old_g)==3,old_g
body=bpy.data.objects['Torso']
skirt=bpy.data.objects['Flared apron skirt']
body_tree=bvh_for(body);skirt_tree=bvh_for(skirt)
arms=[o for o in scene.objects if o.name.startswith('ArtistF continuous arm')]
assert len(arms)==2

def front_hit(trees,x,z):
    hits=[]
    for tree in trees:
        hit,normal,idx,d=tree.ray_cast(Vector((x,-2,z)),Vector((0,1,0)))
        if hit is not None:hits.append(hit.y)
    if not hits:raise RuntimeError('Garment patch outside underlying surface: '+str((x,z)))
    return min(hits)

def cloth_patch(name,trees,cz,rz,width_bottom,width_top,material,thickness,hem_bend=0.):
    # Closed tailored panel with rounded corners and a low-relief cloth surface.
    # Raycast the actual substrate rather than using a flat floating box.
    n=96;rings=20;count=1+n*rings
    verts=[];faces=[]
    for front in (True,False):
        def point(a,r):
            sa=math.sin(a);ca=math.cos(a)
            ux=r*math.copysign(abs(ca)**.52,ca)
            uz=r*math.copysign(abs(sa)**.52,sa)
            w=width_bottom+(width_top-width_bottom)*(uz+1)*.5
            x=ux*w
            z=cz+rz*uz+hem_bend*ux*ux
            y=front_hit(trees,x,z)
            # A very shallow front relief and a back layer seated inside the cloth/body.
            # The surface follows the torso's curvature, avoiding blocky corners.
            relief=thickness*(.65+.35*(1-r*r))
            relief+=.0025*math.cos(3*math.pi*ux)*(1-r*r)
            return (x,y-relief if front else y+.007,z)
        verts.append(point(0,0))
        for j in range(1,rings+1):
            for i in range(n):
                verts.append(point(math.tau*i/n,j/rings))
        b=0 if front else count
        for i in range(n):
            faces.append((b,b+1+i,b+1+(i+1)%n))
        for j in range(rings-1):
            for i in range(n):
                a=b+1+j*n+i;c=b+1+j*n+(i+1)%n
                faces.append((a,a+n,c+n,c))
    rim=1+(rings-1)*n
    for i in range(n):
        a=rim+i;b=rim+(i+1)%n
        faces.append((a,b,b+count,a+count))
    data=bpy.data.meshes.new(name+' tailored surface');data.from_pydata(verts,[],faces);data.update()
    bm=bmesh.new();bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj)
    data.materials.append(material)
    for p in data.polygons:p.use_smooth=True
    bpy.context.view_layer.update()
    return obj

canvas=bpy.data.materials['Coffee canvas']
pocket_mat=bpy.data.materials['Pocket']
bib_g=cloth_patch('ArtistG tailored apron bib',[body_tree,skirt_tree],.765,.188,.208,.175,canvas,.021,.004)
bib_tree=bvh_for(bib_g)
pocket_g=cloth_patch('ArtistG curved apron pocket',[bib_tree],.636,.045,.102,.105,pocket_mat,.014,.003)
pocket_tree=bvh_for(pocket_g)
thread=mat('G muted linen stitching',(.73,.56,.38),.82)
# A gently curved seam follows the pocket face rather than projecting across it.
seam_pts=[]
for x in (-.083,-.056,-.028,0,.028,.056,.083):
    z=.660+.005*(x/.083)**2
    y=front_hit([pocket_tree],x,z)
    seam_pts.append((x,y-.0015,z))
seam_g=tube('ArtistG pocket stitched lip',seam_pts,[.65,1,1,1,1,1,.65],thread,.0035)
# Seat the two original brass clasps on the newly shaped bib; no other changes.
clasps=[o for o in scene.objects if o.name.startswith('Apron clasp')]
assert len(clasps)==2,[o.name for o in clasps]
for o in clasps:
    p=o.matrix_world.translation
    o.location.y=front_hit([bib_tree],p.x,p.z)-.008
bpy.context.view_layer.update()
garment_qa={}
for obj,substrates in ((bib_g,[body_tree,skirt_tree]),(pocket_g,[bib_tree])):
    tree=bvh_for(obj);top=topology(obj);comp=component_metrics(obj)
    contacts=[len(tree.overlap(t)) for t in substrates]
    collisions={a.name:len(tree.overlap(bvh_for(a))) for a in arms}
    check={'topology':top,'components':comp,'substrate_contact_pairs':contacts,
           'arm_overlap_pairs':collisions,'world_bounds':bounds_world([obj])}
    garment_qa[obj.name]=check
    assert top['nonmanifold_edges']==0 and top['degenerate_faces']==0,check
    assert comp['components']==1 and comp['volume']>0 and sum(contacts)>0,check
    assert not any(collisions.values()),check
clasp_contacts={o.name:len(bib_tree.overlap(bvh_for(o))) for o in clasps}
assert all(clasp_contacts.values()),clasp_contacts
seam_contact=len(pocket_tree.overlap(bvh_for(seam_g)))
assert seam_contact>0,seam_contact
after_g=snapshot_except(('ArtistG ','Apron clasp'))
changed=sorted(n for n in protected_f if after_g.get(n)!=protected_f[n])
added=sorted(set(after_g)-set(protected_f))
assert not changed and not added,{'changed':changed,'unexpected_added':added}
qa={'revision':'owner-g','base_revision':'owner-f','edit_region':'apron bib, pocket, stitched lip and clasp seating only',
    'protected_meshes':len(protected_f),'protected_changed':changed,'unexpected_added':added,
    'removed_meshes':old_g,'garments':garment_qa,'clasp_contacts':clasp_contacts,'pocket_seam_contact':seam_contact,
    'visual_review':'Required: compare F and G clothing close-up',
    'limitations':['Static fitted garment; no cloth simulation or animation yet',
                   'Head and body proportions unchanged; hands remain stylized',
                   'Mobile triangle budget and rigging are pending']}
(out/'artist-qa.json').write_text(json.dumps(qa,indent=2))
print('ARTIST_G_QA',json.dumps(qa),flush=True)

# Export the mesh-only asset before adding cameras/lighting. All materials are original.
bpy.ops.object.select_all(action='DESELECT')
meshes=[o for o in scene.objects if o.type=='MESH']
assert meshes
for o in meshes:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'owner.glb'),export_format='GLB',use_selection=True,export_apply=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'owner.blend'))
tri=0
for o in meshes:
    o.data.calc_loop_triangles();tri+=len(o.data.loop_triangles)
report={'blender_version':bpy.app.version_string,'mesh_count':len(meshes),'triangles':tri,'glb_bytes':(out/'owner.glb').stat().st_size,'rigged':False,'license':'Original procedural prototype; no imported third-party assets','revision':'owner-g','quality_gate':'Visual review required; not production-approved'}
assert report['glb_bytes']>1000 and tri>0
(out/'report.json').write_text(json.dumps(report,indent=2))

# ---- H mobile candidate: independent from the editable high-detail G master ----
# Keep owner.blend / owner.glb as the source of truth. Optimize a separate copy
# with per-region error budgets; fall back to unchanged source meshes if needed.
master_hashes={o.name:mesh_fingerprint(o) for o in meshes}
mobile=[];lod_checks={}
def triangle_count(obj):
    obj.data.calc_loop_triangles()
    return len(obj.data.loop_triangles)
def sample_surface(obj):
    obj.data.calc_loop_triangles()
    world=[obj.matrix_world@v.co for v in obj.data.vertices]
    for p in world:yield p
    # Triangle centroids help detect displacement beyond retained vertices.
    for tri in obj.data.loop_triangles:
        a,b,c=(world[i] for i in tri.vertices)
        yield (a+b+c)/3
def directed_sample_error(obj,tree):
    worst=0.;count=0
    for point in sample_surface(obj):
        hit,normal,index,distance=tree.find_nearest(point)
        if hit is None:raise RuntimeError('LOD distance sample missed mesh')
        worst=max(worst,distance);count+=1
    return worst,count
def clone_mobile(src):
    obj=src.copy();obj.data=src.data.copy()
    obj.name='Mobile '+src.name
    scene.collection.objects.link(obj)
    bpy.context.view_layer.update()
    return obj
def discard_mobile(obj):
    data=obj.data
    bpy.data.objects.remove(obj,do_unlink=True)
    if not data.users:bpy.data.meshes.remove(data)
for src in meshes:
    total=triangle_count(src)
    old_top=topology(src)
    old_comp=component_metrics(src)['components']
    old_tree=bvh_for(src)
    old_bounds=bounds_world([src])
    is_face=src.name.startswith(('ArtistE ','Face sculpt','Nose','Ear'))
    is_hair=src.name.startswith(('ArtistD ','Bun','Ribbon'))
    is_arm=src.name.startswith('ArtistF ')
    limit=.002 if is_face else (.003 if is_hair else .004)
    # Preserve vertex-painted cheeks, very small details, and their materials.
    colored=bool(len(src.data.color_attributes))
    ratios=([.18,.30,.48,.70] if is_face or is_arm else
            [.22,.36,.55,.75] if is_hair else [.35,.55,.75])
    attempts=[];chosen=None
    if total>=400 and not colored:
        for ratio in ratios:
            obj=clone_mobile(src)
            bpy.ops.object.select_all(action='DESELECT')
            obj.select_set(True);bpy.context.view_layer.objects.active=obj
            mod=obj.modifiers.new('Measured mobile geometry reduction','DECIMATE')
            mod.decimate_type='COLLAPSE';mod.ratio=ratio
            bpy.ops.object.modifier_apply(modifier=mod.name)
            bpy.context.view_layer.update()
            top=topology(obj)
            components=component_metrics(obj)['components']
            a,n1=directed_sample_error(src,bvh_for(obj))
            b,n2=directed_sample_error(obj,old_tree)
            bounds_delta=max(abs(x-y) for old,new in zip(old_bounds,bounds_world([obj])) for x,y in zip(old,new))
            material_ok=[m.name if m else '' for m in src.data.materials]==[m.name if m else '' for m in obj.data.materials]
            passed=(triangle_count(obj)<total and
                    top['nonmanifold_edges']<=old_top['nonmanifold_edges'] and
                    top['degenerate_faces']<=old_top['degenerate_faces'] and
                    components==old_comp and max(a,b,bounds_delta)<=limit and material_ok)
            record={'ratio':ratio,'triangles':triangle_count(obj),'source_to_candidate':round(a,7),
                    'candidate_to_source':round(b,7),'bounds_delta':round(bounds_delta,7),
                    'samples':n1+n2,'topology':top,'components':components,
                    'materials_preserved':material_ok,'passed':passed}
            attempts.append(record)
            if passed:chosen=obj;break
            discard_mobile(obj)
    if chosen is None:
        chosen=clone_mobile(src)
        reason='vertex_color_preservation' if colored else ('small_detail' if total<400 else 'error_or_topology_budget')
        selected={'ratio':1.,'triangles':total,'source_to_candidate':0.,'candidate_to_source':0.,
                  'bounds_delta':0.,'materials_preserved':True,'passed':True,'fallback':reason}
    else:selected=attempts[-1]
    lod_checks[src.name]={'source_triangles':total,'error_budget_model_units':limit,
                         'selected':selected,'attempts':attempts}
    mobile.append(chosen)
assert len(mobile)==len(meshes)
assert all(mesh_fingerprint(o)==master_hashes[o.name] for o in meshes)
bpy.ops.object.select_all(action='DESELECT')
for o in mobile:o.select_set(True)
mobile_path=out/'owner-mobile.glb'
bpy.ops.export_scene.gltf(filepath=str(mobile_path),export_format='GLB',use_selection=True,export_apply=True)
# Verify the separate export is a well-formed GLB container with mesh primitives.
raw=mobile_path.read_bytes()
magic,version,declared=struct.unpack_from('<4sII',raw)
assert magic==b'glTF' and version==2 and declared==len(raw)
chunk_len,chunk_type=struct.unpack_from('<I4s',raw,12)
assert chunk_type==b'JSON' and 20+chunk_len<=len(raw)
doc=json.loads(raw[20:20+chunk_len].decode('utf-8'))
assert doc.get('meshes') and all(p.get('attributes',{}).get('POSITION') is not None
    for m in doc['meshes'] for p in m['primitives'])
mobile_tri=sum(triangle_count(o) for o in mobile)
target=80000
lod_report={'revision':'owner-h-mobile-candidate','source_revision':'owner-g',
    'source_triangles':tri,'candidate_triangles':mobile_tri,'target_triangles':target,
    'target_met':mobile_tri<=target,'reduction_pct':round(100*(1-mobile_tri/tri),2),
    'source_glb_bytes':report['glb_bytes'],'candidate_glb_bytes':len(raw),
    'source_mesh_count':len(meshes),'candidate_mesh_count':len(mobile),
    'source_geometry_unchanged':True,'per_mesh':lod_checks,
    'limitations':['Sampled geometric distances, not a proof of identical surface or appearance',
                   'Visual comparison, skinning, material appearance and real mobile FPS still required',
                   'Target is experimental; the master remains intact']}
(out/'mobile-qa.json').write_text(json.dumps(lod_report,indent=2))
report['mobile_candidate']={k:v for k,v in lod_report.items() if k!='per_mesh'}
print('ARTIST_H_LOD',json.dumps(report['mobile_candidate']),flush=True)
# Keep the master visible for its existing review renders.
for o in mobile:o.hide_render=True

# Soft studio lighting and four independently rendered views.
ground=mat('Studio backdrop',(.69,.57,.66))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003));assign(bpy.context.object,'Backdrop',ground)
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.7,.58,.64,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.32
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(n,loc,power,size,color):
    d=bpy.data.lights.new(n,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(n,d);scene.collection.objects.link(o);o.location=loc;aim(o,(0,0,1.1))
area('Warm key',(-3,-4,5),450,4,(1,.82,.65));area('Soft fill',(4,-2,3),240,3,(.78,.83,1));area('Rim',(1,3,4),390,3,(1,.8,.7))
d=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO';d.ortho_scale=2.85
scene.render.engine='CYCLES';scene.cycles.samples=128;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.025;scene.render.resolution_x=768;scene.render.resolution_y=768;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
# Ubuntu Blender package is built without OpenImageDenoiser. Keep full
# preview resolution and compensate with more samples and stricter noise threshold.
report['render_settings']={'engine':'CYCLES','samples':128,'denoising':False,'adaptive_threshold':.025,'resolution':[768,768]}
(out/'report.json').write_text(json.dumps(report,indent=2))
for name,deg in [('front',0),('three-quarter',35),('side',90),('back',180)]:
    a=math.radians(deg);cam.location=(math.sin(a)*5,-math.cos(a)*5,2.1);aim(cam,(0,0,1.08));scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
# Additional close-up for hairline, eye and face review.
d.ortho_scale=1.25
cam.location=(0,-5,1.65);aim(cam,(0,0,1.60))
scene.render.filepath=str(out/'face-closeup.png');bpy.ops.render.render(write_still=True)
# Body detail for sleeve, wrist, palm and thumb review.
d.ortho_scale=1.26
cam.location=(1.6,-5,1.1);aim(cam,(0,0,.70))
scene.render.filepath=str(out/'body-closeup.png');bpy.ops.render.render(write_still=True)
# Matched viewpoints and render settings for the mobile candidate.
for o in meshes:o.hide_render=True
for o in mobile:o.hide_render=False
d.ortho_scale=2.85
for name,deg in [('front',0),('three-quarter',35)]:
    a=math.radians(deg);cam.location=(math.sin(a)*5,-math.cos(a)*5,2.1);aim(cam,(0,0,1.08));scene.render.filepath=str(out/('mobile-'+name+'.png'));bpy.ops.render.render(write_still=True)
d.ortho_scale=1.25
cam.location=(0,-5,1.65);aim(cam,(0,0,1.60))
scene.render.filepath=str(out/'mobile-face-closeup.png');bpy.ops.render.render(write_still=True)
print('ASSET_REPORT',json.dumps(report))
