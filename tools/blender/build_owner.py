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
report={'blender_version':bpy.app.version_string,'mesh_count':len(meshes),'triangles':tri,'glb_bytes':(out/'owner.glb').stat().st_size,'rigged':False,'license':'Original procedural prototype; no imported third-party assets','revision':'owner-b','quality_gate':'Visual review required; not production-approved'}
assert report['glb_bytes']>1000 and tri>0
(out/'report.json').write_text(json.dumps(report,indent=2))
# Soft studio lighting and four independently rendered views.
ground=mat('Studio backdrop',(.69,.57,.66))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003));assign(bpy.context.object,'Backdrop',ground)
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.7,.58,.64,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.32
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(n,loc,power,size,color):
    d=bpy.data.lights.new(n,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(n,d);scene.collection.objects.link(o);o.location=loc;aim(o,(0,0,1.1))
area('Warm key',(-3,-4,5),450,4,(1,.82,.65));area('Soft fill',(4,-2,3),240,3,(.78,.83,1));area('Rim',(1,3,4),390,3,(1,.8,.7))
d=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO';d.ortho_scale=2.85
scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.04;scene.render.resolution_x=512;scene.render.resolution_y=512;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
for name,deg in [('front',0),('three-quarter',35),('side',90),('back',180)]:
    a=math.radians(deg);cam.location=(math.sin(a)*5,-math.cos(a)*5,2.1);aim(cam,(0,0,1.08));scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
print('ASSET_REPORT',json.dumps(report))
