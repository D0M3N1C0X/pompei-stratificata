# =====================================================================
# I PROTAGONISTI: poche figure molto curate, per i punti dove ci si ferma.
#
#   python protagonisti.py fornaio|oste|cliente|fullone|fabbro|magistrato|matrona|ancella|padre|bambino|lavorante|feltraio [--uscita cartella]
#   python protagonisti.py magistrato --toga [--uscita cartella]
#   python protagonisti.py fornaio|oste|cliente|fullone|fabbro|matrona|ancella|padre|bambino|lavorante|feltraio [--uscita cartella] --finitura
#
# Gira con il modulo bpy (pip install bpy) o dentro Blender. Serve MPFB
# (https://github.com/makehumancommunity/mpfb2) e il pacchetto CC0
# makehuman_system_assets_cc0.zip.
#
# Rispetto alle figure della folla (figure_romane.py):
#   · corpo intero di MakeHuman, con il volto e le dita articolate;
#   · la tunica è un rettangolo di lana cucito ai lati e sulle spalle, come
#     nelle tuniche romane, e la cintura lo stringe: le pieghe vengono dalla
#     simulazione, non sono disegnate;
#   · le pieghe fini si trasferiscono in una normal map, così la veste che
#     va nel sito resta leggera.
#
# Volto, corporatura, tinta e misure della tunica sono IPOTESI.
# =====================================================================
import bpy, bmesh, os, sys, math, json, time
import numpy as np
from mathutils import Vector, Matrix, Quaternion
import addon_utils

addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

DATI = LocationService.get_user_data
lin = lambda c: tuple((v / 255) ** 2.2 for v in c) + (1,)

CHI = {
    'padre': dict(
        macro={'gender': 1.0, 'age': 0.62, 'muscle': 0.60, 'weight': 0.50, 'proportions': 0.52, 'height': 0.45,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.88, 'african': 0.08, 'asian': 0.04}},
        volto={'expression/units/caucasian/eyebrows-left-inner-up': 0.5, 'expression/units/caucasian/eyebrows-right-inner-up': 0.5, 'expression/units/caucasian/eye-left-slit': 0.35, 'expression/units/caucasian/eye-right-slit': 0.35,
               'nose/nose-hump-incr': 0.4, 'head/head-oval': 0.4, 'chin/chin-prominent-incr': 0.2},
        pelle='middleage_caucasian_male', tinta=(0.74, 0.60, 0.49), capelli='short02', col_capelli=(0.085, 0.060, 0.045),
        barba=True, sopracciglia='eyebrow001', lana=(150, 122, 88), orlo=0.47, largo=0.78, gesto='fugge'),
    'bambino': dict(
        macro={'gender': 0.9, 'age': 0.14, 'muscle': 0.50, 'weight': 0.50, 'proportions': 0.50, 'height': 0.50,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.88, 'african': 0.08, 'asian': 0.04}},
        volto={'expression/units/caucasian/eyebrows-left-inner-up': 0.6, 'expression/units/caucasian/eyebrows-right-inner-up': 0.6},
        pelle='young_caucasian_male', tinta=(0.80, 0.67, 0.56), capelli='short02', col_capelli=(0.120, 0.080, 0.055),
        sopracciglia='eyebrow006', lana=(196, 182, 150), orlo=0.50, largo=0.80, collo=0.080, piccolo=0.72, gesto='fugge'),
    'matrona': dict(
        macro={'gender': 0.0, 'age': 0.66, 'muscle': 0.42, 'weight': 0.58, 'proportions': 0.60, 'height': 0.46,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.92, 'african': 0.05, 'asian': 0.03}},
        volto={'nose/nose-hump-incr': 0.45, 'chin/chin-prominent-incr': 0.15, 'head/head-oval': 0.4,
               'cheek/l-cheek-bones-incr': 0.25, 'cheek/r-cheek-bones-incr': 0.25},
        pelle='middleage_caucasian_female', tinta=(0.82, 0.72, 0.63), capelli='short02', col_capelli=(0.150, 0.082, 0.050), stempia=0.02,
        sopracciglia='eyebrow002', lana=(150, 74, 62), sotto=(228, 219, 198), orlo=0.125, largo=0.84, collo=0.088, vita=0.235, siede=True, taglio='sciolta', gesto='specchio'),
    'ancella': dict(
        macro={'gender': 0.0, 'age': 0.53, 'muscle': 0.52, 'weight': 0.48, 'proportions': 0.52, 'height': 0.42,
               'cupsize': 0.45, 'firmness': 0.5, 'race': {'caucasian': 0.84, 'african': 0.10, 'asian': 0.06}},
        volto={'nose/nose-scale-horiz-incr': 0.25, 'chin/chin-width-incr': 0.2, 'head/head-round': 0.35},
        pelle='young_caucasian_female', tinta=(0.77, 0.65, 0.54), capelli='short02', col_capelli=(0.125, 0.080, 0.052), stempia=0.02,
        sopracciglia='eyebrow001', lana=(176, 164, 128), orlo=0.17, largo=0.76, collo=0.082, taglio='raccolta', gesto='pettina'),
    'magistrato': dict(
        macro={'gender': 1.0, 'age': 0.78, 'muscle': 0.48, 'weight': 0.60, 'proportions': 0.55, 'height': 0.50,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.94, 'african': 0.04, 'asian': 0.02}},
        volto={'expression/units/caucasian/eyebrows-left-down': 0.2, 'expression/units/caucasian/eyebrows-right-up': 0.3,
               'nose/nose-hump-incr': 0.7, 'chin/chin-prominent-incr': 0.4, 'head/head-rectangular': 0.4,
               'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        pelle='old_caucasian_male', tinta=(0.80, 0.70, 0.61), capelli='short02', col_capelli=(0.23, 0.21, 0.19), stempia=0.05,
        sopracciglia='eyebrow009', lana=(232, 226, 210), orlo=0.27, toga=True, gesto='parla'),
    'fornaio': dict(
        macro={'gender': 1.0, 'age': 0.80, 'muscle': 0.62, 'weight': 0.62, 'proportions': 0.45, 'height': 0.38,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.86, 'african': 0.08, 'asian': 0.06}},
        volto={'nose/nose-hump-incr': 0.5, 'nose/nose-scale-horiz-incr': 0.3, 'chin/chin-width-incr': 0.35,
               'head/head-square': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3,
               'forehead/forehead-scale-vert-decr': 0.2, 'eyes/l-eye-bag-incr': 0.35, 'eyes/r-eye-bag-incr': 0.35},
        pelle='old_caucasian_male', tinta=(0.76, 0.66, 0.56), capelli='short04', col_capelli=(0.17, 0.14, 0.115),
        sopracciglia='eyebrow009', lana=(214, 202, 176), orlo=0.47, gesto='impasta'),
    'oste': dict(
        macro={'gender': 1.0, 'age': 0.86, 'muscle': 0.42, 'weight': 0.86, 'proportions': 0.40, 'height': 0.42,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.90, 'african': 0.06, 'asian': 0.04}},
        volto={'expression/units/caucasian/eyebrows-left-up': 0.25, 'expression/units/caucasian/eyebrows-right-up': 0.35,
               'nose/nose-scale-horiz-incr': 0.5, 'nose/nose-volume-incr': 0.4, 'chin/chin-width-incr': 0.5,
               'head/head-round': 0.5, 'cheek/l-cheek-volume-incr': 0.5, 'cheek/r-cheek-volume-incr': 0.5,
               'eyes/l-eye-bag-incr': 0.3, 'eyes/r-eye-bag-incr': 0.3},
        pelle='old_caucasian_male', tinta=(0.78, 0.66, 0.55), capelli='short02', col_capelli=(0.20, 0.17, 0.145),
        sopracciglia='eyebrow010', lana=(190, 172, 140), orlo=0.45, largo=0.78, gesto='versa'),
    'cliente': dict(
        macro={'gender': 1.0, 'age': 0.66, 'muscle': 0.66, 'weight': 0.42, 'proportions': 0.55, 'height': 0.48,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.74, 'african': 0.20, 'asian': 0.06}},
        volto={'nose/nose-hump-incr': 0.3, 'head/head-oval': 0.5, 'chin/chin-prominent-incr': 0.2,
               'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        pelle='middleage_caucasian_male', tinta=(0.66, 0.50, 0.39), capelli='short01', col_capelli=(0.055, 0.04, 0.032),
        barba=True, sopracciglia='eyebrow001', lana=(122, 92, 70), orlo=0.50, largo=0.78, gesto='attende'),
    'fullone': dict(
        macro={'gender': 1.0, 'age': 0.60, 'muscle': 0.60, 'weight': 0.34, 'proportions': 0.45, 'height': 0.36,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.62, 'african': 0.32, 'asian': 0.06}},
        volto={'expression/units/caucasian/eyebrows-left-inner-up': 0.35, 'expression/units/caucasian/eyebrows-right-inner-up': 0.35,
               'nose/nose-scale-horiz-incr': 0.3, 'head/head-oval': 0.4, 'cheek/l-cheek-bones-incr': 0.6, 'cheek/r-cheek-bones-incr': 0.6,
               'eyes/l-eye-bag-incr': 0.4, 'eyes/r-eye-bag-incr': 0.4},
        pelle='middleage_caucasian_male', tinta=(0.56, 0.41, 0.31), capelli='short02', col_capelli=(0.06, 0.045, 0.036),
        sopracciglia='eyebrow006', lana=(176, 164, 140), orlo=0.60, largo=0.74, gesto='pesta', scalzo=True),
    'fabbro': dict(
        macro={'gender': 1.0, 'age': 0.74, 'muscle': 0.88, 'weight': 0.60, 'proportions': 0.52, 'height': 0.46,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.88, 'african': 0.08, 'asian': 0.04}},
        volto={'expression/units/caucasian/eyebrows-left-down': 0.45, 'expression/units/caucasian/eyebrows-right-down': 0.45, 'expression/units/caucasian/eye-left-slit': 0.25, 'expression/units/caucasian/eye-right-slit': 0.25,
               'head/head-square': 0.6, 'chin/chin-width-incr': 0.4, 'nose/nose-hump-incr': 0.4, 'forehead/forehead-scale-vert-decr': 0.2},
        pelle='old_caucasian_male', tinta=(0.70, 0.56, 0.46), capelli='short04', col_capelli=(0.10, 0.08, 0.065),
        sopracciglia='eyebrow009', barba=True, lana=(112, 100, 86), orlo=0.48, largo=0.78, gesto='martella'),
    'feltraio': dict(
        macro={'gender': 1.0, 'age': 0.83, 'muscle': 0.56, 'weight': 0.66, 'proportions': 0.46, 'height': 0.40,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.90, 'african': 0.06, 'asian': 0.04}},
        volto={'nose/nose-hump-incr': 0.6, 'nose/nose-volume-incr': 0.25, 'head/head-rectangular': 0.4, 'chin/chin-prominent-incr': 0.25,
               'expression/units/caucasian/eyebrows-left-up': 0.2, 'expression/units/caucasian/eyebrows-right-up': 0.2,
               'eyes/l-eye-bag-incr': 0.35, 'eyes/r-eye-bag-incr': 0.35},
        pelle='old_caucasian_male', tinta=(0.77, 0.64, 0.54), capelli='short02', col_capelli=(0.21, 0.18, 0.155), stempia=0.04,
        barba=True, sopracciglia='eyebrow009', lana=(140, 78, 58), orlo=0.46, largo=0.78, gesto='feltra'),
    'lavorante': dict(
        macro={'gender': 1.0, 'age': 0.68, 'muscle': 0.66, 'weight': 0.46, 'proportions': 0.48, 'height': 0.42,
               'cupsize': 0.5, 'firmness': 0.5, 'race': {'caucasian': 0.70, 'african': 0.24, 'asian': 0.06}},
        volto={'expression/units/caucasian/eye-left-slit': 0.3, 'expression/units/caucasian/eye-right-slit': 0.3,
               'nose/nose-scale-horiz-incr': 0.4, 'nose/nose-hump-incr': 0.2, 'head/head-oval': 0.3, 'chin/chin-width-incr': 0.25,
               'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        pelle='middleage_caucasian_male', tinta=(0.62, 0.46, 0.35), capelli='short02', col_capelli=(0.07, 0.052, 0.042),
        barba=True, sopracciglia='eyebrow001', lana=(142, 134, 112), orlo=0.50, largo=0.76, gesto='rimesta'),
}

T0 = time.time()
def dico(*a): print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)


def materiale(nome, colore=(1, 1, 1, 1), ruv=0.8, img=None, alfa=False, tinta=None):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = colore; b.inputs['Roughness'].default_value = ruv
    if img:
        t = n.new('ShaderNodeTexImage'); t.image = img
        if tinta:
            a = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4)
            a[:, :3] *= np.array(tinta, dtype=np.float32); img.pixels.foreach_set(a.ravel()); img.update(); img.pack()
        l.new(t.outputs['Color'], b.inputs['Base Color'])
        if alfa: l.new(t.outputs['Alpha'], b.inputs['Alpha'])
    return m


def rilievo(m, forza=0.5):
    n, l = m.node_tree.nodes, m.node_tree.links
    t = next(x for x in n if x.type == 'TEX_IMAGE'); b = n.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = forza; b.inputs['Distance'].default_value = 0.0025
    l.new(t.outputs['Color'], b.inputs['Height']); l.new(b.outputs['Normal'], n['Principled BSDF'].inputs['Normal'])


def corpo(sp):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
    base = HumanService.create_human(macro_detail_dict=sp['macro'])
    radice = LocationService.get_mpfb_data('targets')
    for t, w in sp['volto'].items():
        f = os.path.join(radice, t + '.target.gz')
        if os.path.exists(f): TargetService.load_target(base, f, weight=w)
        else: dico('MANCA il modificatore', t)
    HumanService.add_builtin_rig(base, 'game_engine')
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    prima = set(bpy.data.objects)
    for tipo, nome, file, at in [('eyes', 'high-poly', 'high-poly.mhclo', 'Eyes'),
                                 ('eyebrows', sp['sopracciglia'], sp['sopracciglia'] + '.mhclo', 'Eyebrows'),
                                 ('eyelashes', 'eyelashes01', 'eyelashes01.mhclo', 'Eyelashes'),
                                 ('hair', sp['capelli'], sp['capelli'] + '.mhclo', 'Hair')]:
        HumanService.add_mhclo_asset(os.path.join(DATI(tipo), nome, file), base, asset_type=at, subdiv_levels=0, material_type='MAKESKIN')
    acc = [o for o in bpy.data.objects if o not in prima and o.type == 'MESH']
    # il corpo definitivo: forma cotta, senza le geometrie di servizio
    if base.data.shape_keys:
        dg = bpy.context.evaluated_depsgraph_get()
        co = np.empty(len(base.data.vertices) * 3, dtype=np.float32)
        tot = None
        base.shape_key_add(name='somma', from_mix=True)
        base.data.shape_keys.key_blocks['somma'].data.foreach_get('co', co)
        base.shape_key_clear(); base.data.vertices.foreach_set('co', co); base.data.update()
    # le palpebre chiuse restano come forma a parte: il sito fa battere gli occhi
    espr = os.path.join(radice, 'expression', 'units', 'caucasian')
    for l in ('left', 'right'): TargetService.load_target(base, os.path.join(espr, f'eye-{l}-closure.target.gz'), weight=1.0)
    chiusi = base.shape_key_add(name='battito', from_mix=True)
    for k in [k for k in base.data.shape_keys.key_blocks if k != chiusi and k != base.data.shape_keys.reference_key]: base.shape_key_remove(k)
    chiusi.value = 0
    if sp['gesto'] == 'parla':                                   # chi parla muove anche la bocca: seconda forma, dopo «battito»
        TargetService.load_target(base, os.path.join(espr, 'mouth-open.target.gz'), weight=0.55)
        bocca = base.shape_key_add(name='bocca', from_mix=True); K = base.data.shape_keys
        for k in [k for k in K.key_blocks if k not in (chiusi, bocca, K.reference_key)]: base.shape_key_remove(k)
        bocca = K.key_blocks['bocca']; bocca.value = 0; chiusi = K.key_blocks['battito']
    from mathutils.kdtree import KDTree
    rif = base.data.shape_keys.reference_key.data; kd = KDTree(len(rif))
    for i, v in enumerate(rif): kd.insert(v.co, i)
    kd.balance()
    for o in [o for o in acc if 'eyelash' in o.name]:
        if o.data.shape_keys: o.shape_key_clear()
        o.shape_key_add(name='base'); b = o.shape_key_add(name='battito'); M = base.matrix_world.inverted() @ o.matrix_world; R = o.matrix_world.to_3x3().inverted() @ base.matrix_world.to_3x3()
        for i, v in enumerate(o.data.vertices):
            j = kd.find(M @ v.co)[1]; b.data[i].co = v.co + R @ (chiusi.data[j].co - rif[j].co)
        b.value = 0
    for mod in list(base.modifiers):
        if mod.type != 'ARMATURE': base.modifiers.remove(mod)
    ig = base.vertex_groups['body'].index
    bm = bmesh.new(); bm.from_mesh(base.data); d = bm.verts.layers.deform.active
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[d].get(ig, 0) < 0.5], context='VERTS')
    bm.to_mesh(base.data); bm.free()
    ossa = {b.name for b in rig.data.bones}
    for o in [base] + acc:
        for g in [g for g in o.vertex_groups if g.name not in ossa]: o.vertex_groups.remove(g)
        for p in o.data.polygons: p.use_smooth = True
    base.name = 'corpo'
    cart = os.path.join(DATI('skins'), sp['pelle'])
    png = [os.path.join(cart, f) for f in os.listdir(cart) if f.endswith('diffuse.png')][0]
    base.data.materials.clear()
    base.data.materials.append(materiale('pelle', ruv=0.5, img=bpy.data.images.load(png), tinta=tuple(0.55 + 0.45 * c / 0.8 for c in sp['tinta'])))
    rilievo(base.data.materials[0])
    for o in acc:
        im = next((n.image for m in o.data.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
        chi = next((k for k in ('eyebrow', 'eyelash', 'high-poly', sp['capelli']) if k in o.name), 'altro')
        if chi == 'high-poly' and im: senza_cornea(o, im)
        o.data.materials.clear()
        o.data.materials.append(materiale({'eyebrow': 'ciglia', 'eyelash': 'ciglia', 'high-poly': 'occhi'}.get(chi, 'capelli'),
                                          ruv=0.12 if chi == 'high-poly' else 0.95, img=im, alfa=chi != 'high-poly',
                                          tinta=tuple(c * 4.5 for c in sp['col_capelli']) if chi in (sp['capelli'], 'eyebrow') else None))
    dico('corpo', len(base.data.vertices), 'vertici', [o.name for o in acc])
    return base, rig, acc


def smooth(a, b, v):
    t = max(0.0, min(1.0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


def senza_cornea(o, im):
    """L'occhio di MakeHuman ha un guscio trasparente: nel sito costerebbe
    una passata con la trasparenza. Si toglie, e il lucido va sull'iride."""
    w, h = im.size; a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, 3]
    uv = o.data.uv_layers.active.data; bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); via = []
    for p in o.data.polygons:
        c = sum((uv[i].uv for i in p.loop_indices), Vector((0, 0))) / p.loop_total
        if a[int(c.y * h) % h, int(c.x * w) % w] < 0.5: via.append(bm.faces[p.index])
    dico('occhi: tolte', len(via), 'facce su', len(bm.faces))
    bmesh.ops.delete(bm, geom=via, context='FACES'); bm.to_mesh(o.data); bm.free()


def gira(rig, osso, verso):
    """punta l'osso nella direzione data (coordinate del mondo)"""
    pb = rig.pose.bones[osso]; bpy.context.view_layer.update()
    ora = (pb.tail - pb.head).normalized()
    q = ora.rotation_difference(Vector(verso).normalized())
    m = Matrix.Translation(pb.head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-pb.head) @ pb.matrix
    pb.matrix = m; bpy.context.view_layer.update()


def pesa(ob, base, rig, solo=None):
    """Pesi della veste dalla pelle (posata) più vicina, sfumati sui vicini; poi
    la veste si riporta alla posa di riposo con l'inverso della deformazione."""
    from mathutils.kdtree import KDTree
    dg = bpy.context.evaluated_depsgraph_get(); ev = base.evaluated_get(dg)
    kd = KDTree(len(ev.data.vertices))
    for i, v in enumerate(ev.data.vertices): kd.insert(base.matrix_world @ v.co, i)
    kd.balance()
    escl = ('hand', 'thumb', 'index', 'middle', 'ring', 'pinky', 'head', 'foot', 'ball', 'calf')
    if ob.name == 'veste' and ob.get('lunga'): escl = tuple(e for e in escl if e != 'calf')
    if solo: escl = tuple(b.name for b in rig.data.bones if not b.name.startswith(solo))
    # sotto il giro manica la stoffa segue il busto: con i pesi del braccio si
    # alzava come un'ala a ogni gesto
    sotto = ob.data.attributes.get('sotto')
    nomi = [b.name for b in rig.data.bones]; pos = {n: i for i, n in enumerate(nomi)}
    gb = [g.name for g in base.vertex_groups]; n = len(ob.data.vertices)
    W = np.zeros((n, len(nomi)))
    for v in ob.data.vertices:
        busto = sotto and sotto.data[v.index].value > 0.02
        for _, i, d in kd.find_n(v.co, 60 if busto else 6):
            for g in base.data.vertices[i].groups:
                b = gb[g.group]
                if b in pos and not b.startswith(escl) and not (busto and b.startswith(('upperarm', 'lowerarm', 'clavicle'))): W[v.index, pos[b]] += g.weight / (d + 0.01)
    W[W.sum(1) == 0, pos['pelvis']] = 1; W /= W.sum(1, keepdims=True)
    e = np.array([x.vertices[:] for x in ob.data.edges])
    for _ in range(14):
        S = W.copy(); c = np.ones(n)
        np.add.at(S, e[:, 0], W[e[:, 1]]); np.add.at(S, e[:, 1], W[e[:, 0]])
        np.add.at(c, e[:, 0], 1); np.add.at(c, e[:, 1], 1); W = S / c[:, None]
    ordine = np.argsort(-W, axis=1)
    for r in range(n): W[r, ordine[r, 4:]] = 0
    W /= W.sum(1, keepdims=True)
    M = np.array([np.array(rig.pose.bones[b].matrix @ rig.data.bones[b].matrix_local.inverted()) for b in nomi])
    co = np.array([v.co[:] + (1,) for v in ob.data.vertices])
    T = np.einsum('vb,bij->vij', W, M); r = np.linalg.solve(T, co[:, :, None])[:, :3, 0]
    ob.data.vertices.foreach_set('co', r.ravel()); ob.data.update()
    for j, b in enumerate(nomi):
        idx = np.nonzero(W[:, j] > 0.004)[0]
        if len(idx):
            g = ob.vertex_groups.new(name=b)
            for i in idx: g.add([int(i)], float(W[i, j]), 'REPLACE')
    ob.parent = rig; md = ob.modifiers.new('scheletro', 'ARMATURE'); md.object = rig


def immagine_ciocche(colore, seme=3):
    """Otto colonne di fili lungo la ciocca, scura alla radice: ogni ciocca ne
    prende una, così non sono tutte uguali."""
    r = np.random.default_rng(seme); h, w = 128, 256; a = np.ones((h, w, 4), np.float32)
    fili = np.repeat(r.uniform(0.72, 1.22, (1, w)), h, 0) * r.uniform(0.94, 1.06, (h, w))
    col = np.repeat(r.uniform(0.70, 1.30, 8), w // 8)[None, :]
    v = np.linspace(0, 1, h)[:, None]
    a[:, :, :3] = np.clip((fili * col * (0.62 + 0.55 * v ** 0.8))[:, :, None] * np.array(colore)[None, None, :], 0, 1) ** (1 / 2.2)
    im = bpy.data.images.new('ciocche', w, h); im.pixels.foreach_set(a.ravel()); im.update(); im.pack(); return im


def dipingi_barba(base, facce, colore):
    """Una barba di pochi giorni dipinta nella texture della pelle: puntini
    fitti del colore dei capelli, sfumati ai bordi della zona."""
    im = next(n.image for n in base.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and 'diffuse' in n.image.name)
    w, h = im.size; a = np.array(im.pixels[:], np.float32).reshape(h, w, 4); m = np.zeros((h, w), np.float32)
    uv = base.data.uv_layers.active.data
    for k in facce:
        P = [uv[i].uv for i in base.data.polygons[k].loop_indices]; P = [(p.x * w, p.y * h) for p in P]
        for t in range(1, len(P) - 1):
            (x0, y0), (x1, y1), (x2, y2) = P[0], P[t], P[t + 1]; D = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
            if abs(D) < 1e-9: continue
            X, Y = np.meshgrid(np.arange(int(min(x0, x1, x2)), int(max(x0, x1, x2)) + 2), np.arange(int(min(y0, y1, y2)), int(max(y0, y1, y2)) + 2))
            u = ((y1 - y2) * (X - x2) + (x2 - x1) * (Y - y2)) / D; v = ((y2 - y0) * (X - x2) + (x0 - x2) * (Y - y2)) / D
            q = (u > -0.02) & (v > -0.02) & (u + v < 1.02) & (X >= 0) & (Y >= 0) & (X < w) & (Y < h); m[Y[q], X[q]] = 1
    raggio = max(2, w // 110)
    for _ in range(3):
        for asse in (0, 1):
            c = np.cumsum(np.pad(m, [(raggio + 1, raggio) if k == asse else (0, 0) for k in (0, 1)]), axis=asse)
            m = (np.take(c, range(2 * raggio + 1, c.shape[asse]), asse) - np.take(c, range(0, c.shape[asse] - 2 * raggio - 1), asse)) / (2 * raggio + 1)
    lato = max(1, w // 1024); r = np.random.default_rng(5).random((h // lato + 1, w // lato + 1)).astype(np.float32)
    pelo = np.kron(r, np.ones((lato, lato), np.float32))[:h, :w]
    f = np.clip(m * (0.30 + 0.62 * (pelo > 0.62)), 0, 0.85)[:, :, None]
    a[:, :, :3] = a[:, :, :3] * (1 - f) + np.array(colore, np.float32)[None, None, :] ** (1 / 2.2) * 0.85 * f
    im.pixels.foreach_set(a.ravel()); im.update(); im.pack(); dico('barba dipinta su', len(facce), 'facce')


def ciocche(sp, base, rig):
    """I capelli a ciocche, al posto della calotta di MakeHuman: strisce curve
    che partono dalla cima del capo e scendono seguendo il cranio, in avanti
    sulla fronte come nei ritratti del I secolo. La calotta dice solo dove
    crescono. Taglio e colore sono [ipotesi]."""
    from mathutils.bvhtree import BVHTree
    cal = next(o for o in bpy.data.objects if o.type == 'MESH' and 'short' in o.name)
    mw = base.matrix_world; V = [mw @ v.co for v in base.data.vertices]
    ig = base.vertex_groups['head'].index
    testa = {v.index for v in base.data.vertices if any(g.group == ig and g.weight > 0.5 for g in v.groups)}
    facce = [tuple(p.vertices) for p in base.data.polygons if all(i in testa for i in p.vertices)]
    cute = BVHTree.FromPolygons(V, facce); ic = cal.matrix_world
    sopra = BVHTree.FromPolygons([ic @ v.co for v in cal.data.vertices], [tuple(p.vertices) for p in cal.data.polygons])
    zmax = max(V[i].z for i in testa); ys = [V[i].y for i in testa if V[i].z > zmax - 0.09]
    centro = Vector((0, (min(ys) + max(ys)) / 2, zmax - 0.10)); cima = Vector((0, centro.y + 0.045, zmax - 0.004))
    def chioma(f):
        P = [V[i] for i in f]; c = sum(P, Vector()) / len(P); n = (P[1] - P[0]).cross(P[2] - P[0]).normalized()
        if n.dot(c - centro) < 0: n = -n
        h = sopra.ray_cast(c + n * 0.0005, n, 0.045)
        return h[0] is not None and n.dot((c - centro).normalized()) > 0.55, c, n
    # le basette finiscono a metà orecchio: davanti all'orecchio, sotto quella
    # quota, la calotta scendeva sulla guancia
    orecchio = max((V[i] for i in testa), key=lambda v: abs(v.x))
    def buona(f):
        si, c, _ = chioma(f)
        if sp.get('taglio') and c.y < orecchio.y - 0.030 and c.z < zmax - 0.037 - 13 * c.x * c.x: return False      # la fronte scoperta
        return si and not (c.y < orecchio.y + 0.004 and c.z < orecchio.z + 0.012 + min(sp.get('stempia', 0.036), max(0.0, orecchio.y - 0.018 - c.y) * 1.1))
    buone = [f for f in facce if buona(f)]
    orlo_ = set()                                                # le donne hanno la fronte scoperta: l'attaccatura è fatta di fili, non del bordo delle facce
    if sp.get('taglio'):
        conta = {}
        for f in facce:
            for i in f: conta[i] = conta.get(i, 0) + 1
        for f in buone:
            for i in f: conta[i] -= 1
        orlo_ = {i for i, n in conta.items() if n > 0}
    r = np.random.default_rng(11); vv, ff, uv = [], [], []
    def semina(zona, N, lungo, largo_, alto_, verso):
        aree = np.array([sum((V[f[k]] - V[f[0]]).cross(V[f[k + 1]] - V[f[0]]).length / 2 for k in range(1, len(f) - 1)) for f in zona])
        usati = {}                                                # la cute scura: fra le ciocche non si vede la pelle
        for f in zona:
            if any(i in orlo_ for i in f): continue
            q = []
            for i in f:
                if i not in usati: usati[i] = len(vv); vv.append(V[i] + (V[i] - centro).normalized() * 0.0016)
                q.append(usati[i])
            ff.append(q); uv.append([(0.03, 0.12)] * len(q))
        for f in [zona[i] for i in r.choice(len(zona), N, p=aree / aree.sum())]:
            w = r.dirichlet(np.ones(len(f))); p = sum((V[i] * float(k) for i, k in zip(f, w)), Vector())
            n = (p - centro).normalized()
            d = verso(p); d = d - n * d.dot(n)
            if d.length < 0.004: d = Vector((0, -1, 0)); d = d - n * d.dot(n)
            lat = n.cross(d.normalized()).normalized(); d = (d.normalized() + lat * float(r.normal(0, 0.28))).normalized()
            lung = float(r.uniform(*lungo)) * (0.72 if p.z < centro.z + 0.03 else 1.0)
            largo = float(r.uniform(*largo_)); col = int(r.integers(0, 8)); arco = float(r.normal(0, 0.35))
            alto = float(r.uniform(*alto_)); base_ = len(vv); pos = p
            for k, (t, q, s_) in enumerate(((0, 0.0012, 0.22 if sp.get('taglio') else 0.75), (0.35, alto, 1.0), (0.7, alto * 0.95, 0.72), (1.0, alto * 0.40, 0.22))):
                if k:
                    pos = pos + d * lung * 0.34; pos = cute.find_nearest(pos)[0]
                    n = (pos - centro).normalized()
                    d = (d - n * d.dot(n)).normalized(); d = (d + n.cross(d) * arco * 0.25).normalized()
                l_ = n.cross(d).normalized() * largo * s_
                vv.extend([pos + n * (q - 0.0010) - l_, pos + n * (q + 0.0008), pos + n * (q - 0.0010) + l_])
            for k in range(3):
                a = base_ + k * 3
                for j in (0, 1):
                    ff.append([a + j, a + j + 1, a + j + 4, a + j + 3]); u0 = (col + 0.08 + j * 0.42) / 8; u1 = u0 + 0.42 / 8
                    t0, t1 = 0.06 + k * 0.31, 0.06 + (k + 1) * 0.31; uv.append([(u0, t0), (u1, t0), (u1, t1), (u0, t1)])
    N = int(sp.get('ciocche', 1050))
    taglio = sp.get('taglio')
    if not taglio: semina(buone, N, (0.018, 0.033), (0.0020, 0.0037), (0.0026, 0.0056), lambda p: p - cima)
    else:                                                        # le donne: capelli lunghi, tirati indietro
        nuca = Vector((0, max(ys) + 0.004, centro.z + (0.012 if taglio == 'raccolta' else -0.035)))
        def indietro(p):                                          # davanti salgono dalla fronte, ai lati vanno indietro, dietro scendono alla nuca
            if p.y > centro.y + 0.015: return nuca - p
            w = smooth(0.075, 0.035, abs(p.x)) if abs(p.x) > 0.035 else 1.0
            return Vector((-p.x * 0.3, 1.0, 1.5 * w + 0.05))
        bordo_ = [f for f in buone if any(i in orlo_ for i in f)]
        semina(bordo_, 420, (0.045, 0.060), (0.0012, 0.0022), (0.0014, 0.0030), indietro)
        semina(buone, int(N * 0.7), (0.040, 0.065), (0.0018, 0.0032), (0.0022, 0.0042), indietro)
        def nastro(P, largo_, col, t0=0.10):
            b0 = len(vv); m_ = len(P) - 1
            for k, q in enumerate(P):
                d = (P[min(m_, k + 1)] - P[max(0, k - 1)]).normalized(); fu = Vector((q.x - 0, q.y - centro.y, 0)).normalized(); l_ = d.cross(fu).normalized() * largo_ * (1.0 if k < m_ else 0.35)
                vv.extend([q - l_, q + fu * 0.0018, q + l_])
            for k in range(m_):
                a = b0 + k * 3; u0 = (col + 0.06) / 8
                for j in (0, 1): ff.append([a + j, a + j + 1, a + j + 4, a + j + 3]); uv.append([(u0 + j * 0.055, t0 + 0.85 * k / m_), (u0 + (j + 1) * 0.055, t0 + 0.85 * k / m_), (u0 + (j + 1) * 0.055, t0 + 0.85 * (k + 1) / m_), (u0 + j * 0.055, t0 + 0.85 * (k + 1) / m_)])
        def cordone(P, raggio, col, lati=6):                     # una ciocca attorcigliata: ricci, treccia dello chignon
            b0 = len(vv); m_ = len(P) - 1
            for k, q in enumerate(P):
                d = (P[min(m_, k + 1)] - P[max(0, k - 1)]).normalized(); a_ = d.cross(Vector((0.31, 0.2, 0.93))).normalized(); b_ = d.cross(a_); r_ = raggio * (1 if 0 < k < m_ else 0.45)
                vv.extend([q + (a_ * math.cos(2 * math.pi * i / lati) + b_ * math.sin(2 * math.pi * i / lati)) * r_ for i in range(lati)])
            for k in range(m_):
                for i in range(lati):
                    a = b0 + k * lati; j = (i + 1) % lati; ff.append([a + i, a + j, a + lati + j, a + lati + i]); u = (col + i / lati) / 8; w_ = 1 / lati / 8; uv.append([(u, .3 + .5 * k / m_), (u + w_, .3 + .5 * k / m_), (u + w_, .3 + .5 * (k + 1) / m_), (u, .3 + .5 * (k + 1) / m_)])
        if taglio == 'raccolta':                                 # lo chignon: una treccia avvolta sulla nuca [ipotesi]
            c0 = cute.find_nearest(nuca)[0]; asse = Vector((0, 1, 0.12)).normalized(); e1 = Vector((1, 0, 0)); e2 = asse.cross(e1)
            for f0 in (0, 2.1, 4.2):
                cordone([c0 + asse * (0.012 + 0.020 * k / 60 + 0.0035 * math.sin(k * 1.1 + f0)) + (e1 * math.cos(k * 0.30) + e2 * math.sin(k * 0.30)) * (0.034 - 0.028 * k / 60 + 0.0035 * math.cos(k * 1.1 + f0)) for k in range(61)], 0.0062, int(f0), 5)
        else:
            # davanti i ricci alti della moda flavia, già pronti: file di anelli
            fronte = [Vector(q) for q in (sum((V[i] for i in f), Vector()) / len(f) for f in buone)]
            for fila_ in range(4):
                for i in range(17 - fila_):
                    a = math.radians(-82 + 164 * (i + 0.5 * (fila_ % 2)) / (16 - fila_)); el = math.radians(28 + 13 * fila_)
                    d = Vector((math.sin(a), -math.cos(a) * math.cos(el), math.sin(el) * (0.35 + 0.65 * math.cos(a)) + 0.25)).normalized()
                    h = cute.ray_cast(centro + d * 0.25, -d, 0.25)[0]
                    if h is None or min((h - q).length for q in fronte) > 0.014: continue
                    c_ = h + d * (0.008 + 0.004 * fila_); e1 = d.cross(Vector((0, 0, 1))).normalized(); e2 = d.cross(e1); g = float(r.uniform(0, 6.28)); s_ = 1 if i % 2 else -1
                    cordone([c_ + d * 0.0075 * math.sin(k / 10 * math.pi) + (e1 * math.cos(g + s_ * k * 0.92) + e2 * math.sin(g + s_ * k * 0.92)) * (0.0088 - 0.0062 * k / 10) for k in range(11)], 0.0036, int(r.integers(0, 8)), 5)
            # dietro, sciolti sulle spalle: è la parte che si sta pettinando
            veste = bpy.data.objects.get('veste'); W_ = [veste.matrix_world @ v.co for v in veste.data.vertices]; schiena = BVHTree.FromPolygons(W_ + V, [tuple(p.vertices) for p in veste.data.polygons] + [tuple(i + len(W_) for i in p.vertices) for p in base.data.polygons])
            dietro = [f for f in buone if sum(V[i].y for i in f) / len(f) > centro.y + 0.02]
            for f in [dietro[i] for i in r.integers(0, len(dietro), 210)]:
                p = sum((V[i] for i in f), Vector()) / len(f); alto = float(r.uniform(0.004, 0.013)); P = [p + (p - centro).normalized() * alto]; x0 = max(-0.062, min(0.062, p.x * 0.75 + float(r.normal(0, 0.012)))); fine = zmax - float(r.uniform(0.47, 0.56)); z_ = P[0].z; prof = float(r.uniform(0.006, 0.030))
                while z_ > fine:
                    z_ -= 0.034; t = smooth(0, 0.14, P[0].z - z_); x_ = p.x + (x0 - p.x) * t; y_ = -1
                    for dx in (-0.02, 0, 0.02):
                        h = schiena.ray_cast(Vector((x_ + dx, 0.45, z_)), Vector((0, -1, 0)), 0.6)[0]
                        if h: y_ = max(y_, h.y)
                    y_ = max(y_ + prof, P[-1].y - 0.012); P.append(Vector((x_ + 0.004 * math.sin(z_ * 40 + p.x * 90), y_, z_)))
                for _ in range(5): P = [P[0]] + [(a + b * 2 + c) / 4 for a, b, c in zip(P, P[1:], P[2:])] + [P[-1]]
                nastro(P, float(r.uniform(0.0045, 0.0072)), int(r.integers(0, 8)))
    if sp.get('barba'):                                           # di qualche giorno, dal naso in giù [ipotesi]
        naso = min((V[i] for i in testa), key=lambda v: v.y); mento = min((V[i].z for i in testa if V[i].y < naso.y + 0.035), default=naso.z - 0.08)
        def barba(f):
            c = sum((V[i] for i in f), Vector()) / len(f); x = abs(c.x); giu = naso.z - c.z
            if c.y > orecchio.y - 0.012 or c.z < mento - 0.004: return False
            if x < 0.027: return giu > 0.050 or (0.008 < giu < 0.019 and c.y < naso.y + 0.035)
            t = min(1.0, max(0.0, (orecchio.y - c.y) / (orecchio.y - naso.y - 0.02)))
            return c.z < orecchio.z * (1 - t) + (naso.z - 0.030) * t
        dipingi_barba(base, [p.index for p in base.data.polygons if all(i in testa for i in p.vertices) and barba(tuple(p.vertices))], sp['col_capelli'])
    me = bpy.data.meshes.new('ciocche'); me.from_pydata(vv, [], ff); L = me.uv_layers.new(name='UVMap').data
    for p_, q in zip(me.polygons, uv):
        for i, c in zip(p_.loop_indices, q): L[i].uv = c
        p_.use_smooth = True
    o = bpy.data.objects.new('ciocche', me); bpy.context.scene.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    for f_ in bm.faces:
        if f_.normal.dot(f_.calc_center_median() - centro) < 0: f_.normal_flip()
    bm.to_mesh(me); bm.free()
    me.materials.append(materiale('ciocche', ruv=0.62, img=immagine_ciocche(sp['col_capelli'])))
    o.vertex_groups.new(name='head').add(list(range(len(vv))), 1.0, 'REPLACE')
    o.parent = rig; o.modifiers.new('scheletro', 'ARMATURE').object = rig
    bpy.data.objects.remove(cal); dico('ciocche', N, 'su', len(buone), 'facce')


def calcei(rig, base):
    """Scarpe chiuse di cuoio, quelle che andavano con la toga: la pelle del
    piede, spianata e gonfiata di pochi millimetri [ipotesi]."""
    ig = {g.index for g in base.vertex_groups if g.name.startswith(('foot', 'ball', 'calf'))}
    # la tomaia è l'involucro convesso del piede (le dita non si leggono), il gambaletto la pelle gonfiata
    from mathutils.kdtree import KDTree
    B = base.data.vertices; suoi = [v for v in B if any(g.group in ig for g in v.groups) and v.co.z < 0.17]
    V, F = [], []
    for lato in (1, -1):
        bm = bmesh.new()
        for v in suoi:
            if v.co.x * lato > 0 and v.co.z < 0.082: bm.verts.new(v.co)
        r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[g for g in set(r['geom_interior'] + r['geom_unused']) if isinstance(g, bmesh.types.BMVert)], context='VERTS')
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 0.02], cuts=2, use_grid_fill=True); bmesh.ops.triangulate(bm, faces=bm.faces)
        for _ in range(3): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bm.normal_update(); bm.verts.index_update(); n = len(V)
        V += [tuple(v.co + v.normal * 0.006) for v in bm.verts]; F += [tuple(v.index + n for v in f.verts) for f in bm.faces]; bm.free()
    ix = {v.index: len(V) + k for k, v in enumerate(suoi)}; V += [tuple(v.co + v.normal * 0.007) for v in suoi]
    F += [tuple(ix[i] for i in q.vertices) for q in base.data.polygons if all(i in ix for i in q.vertices) and min(B[i].co.z for i in q.vertices) > 0.055]
    V = [(x, y, max(z, 0.001)) for x, y, z in V]
    me = bpy.data.meshes.new('calcei'); me.from_pydata(V, [], F); ob = bpy.data.objects.new('calcei', me); bpy.context.scene.collection.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(me); bm.free()
    kd = KDTree(len(suoi))
    for k, v in enumerate(suoi): kd.insert(v.co, k)
    kd.balance(); nomi = {g.index: g.name for g in base.vertex_groups}
    for v in me.vertices:
        for g in suoi[kd.find(v.co)[1]].groups:
            if g.weight > 0: (ob.vertex_groups.get(nomi[g.group]) or ob.vertex_groups.new(name=nomi[g.group])).add([v.index], g.weight, 'REPLACE')
    for q in me.polygons: q.use_smooth = True
    me.materials.append(materiale('calcei', lin((74, 40, 30)), 0.6)); ob.parent = rig; ob.modifiers.new('scheletro', 'ARMATURE').object = rig
    bm = bmesh.new(); bm.from_mesh(base.data); d = bm.verts.layers.deform.active        # il piede sotto non si vede
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0.145 and any(i in ig for i in v[d].keys())], context='VERTS'); bm.to_mesh(base.data); bm.free()


def sandali(rig, base):
    """Suola di cuoio e tre strisce per piede: la forma semplice della solea,
    il sandalo di casa e di bottega [ipotesi]."""
    from mathutils.bvhtree import BVHTree
    from mathutils.geometry import convex_hull_2d
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    rig.animation_data_clear(); bpy.context.view_layer.update()
    alb = BVHTree.FromObject(base, bpy.context.evaluated_depsgraph_get()); V, F = [], []
    for s in (1, -1):
        pie = [v.co for v in base.data.vertices if v.co.x * s > 0 and v.co.z < 0.03]
        z0 = min(c.z for c in pie); P = [Vector((c.x, c.y)) for c in pie]; H = [P[i] for i in convex_hull_2d(P)]
        c = sum(H, Vector((0, 0))) / len(H)
        # distanza dal centro al bordo, dal guscio convesso
        def raggio(d):
            r = 9.0
            for j in range(len(H)):
                a, b = H[j] - c, H[(j + 1) % len(H)] - c; e = b - a; k = d.x * e.y - d.y * e.x
                if abs(k) > 1e-12:
                    t = (a.x * e.y - a.y * e.x) / k; u = (a.x * d.y - a.y * d.x) / k
                    if t > 0 and -1e-6 <= u <= 1 + 1e-6: r = min(r, t)
            return r if r < 9 else 0.05
        o = len(V)
        for z in (z0 + 0.002, z0 - 0.012):
            for i in range(40):
                d = Vector((math.cos(2 * math.pi * i / 40), math.sin(2 * math.pi * i / 40))); q = c + d * (raggio(d) + 0.004); V.append((q.x, q.y, z))
        F += [(o + i, o + (i + 1) % 40, o + 40 + (i + 1) % 40, o + 40 + i) for i in range(40)] + [tuple(o + i for i in range(39, -1, -1)), tuple(o + 40 + i for i in range(40))]
        y0, y1 = min(p.y for p in P), max(p.y for p in P); L = y1 - y0
        cx = lambda y: sum(p.x for p in P if abs(p.y - y) < 0.02) / max(1, sum(abs(p.y - y) < 0.02 for p in P))
        for quota, incl, semi in ((0.27, 0.0, .009), (0.50, 0.35, .008), (0.80, 1.0, .008)):
            y = y0 + L * quota; ce = Vector((cx(y), y, z0 + 0.012 + 0.045 * incl)); n1, o = 24, len(V)
            for k in (-1, 1):
                for i in range(n1 + 1):
                    a = math.pi * i / n1 if incl < 1 else 2 * math.pi * i / n1
                    d = Vector((math.cos(a), 0, math.sin(a))) if incl < 1 else Vector((math.cos(a), math.sin(a), 0.25 * math.sin(a)))
                    lar = Vector((0, k * semi, 0)) if incl < 1 else Vector((0, 0, k * semi))
                    hit = alb.ray_cast(ce + lar + d * 0.14, -d, 0.14)[0]
                    V.append((hit + d * 0.0035) if hit else (ce + lar + d * 0.04))
            F += [(o + i, o + i + 1, o + n1 + 2 + i, o + n1 + 1 + i) for i in range(n1)]
    me = bpy.data.meshes.new('sandali'); me.from_pydata([tuple(v) for v in V], [], F)
    ob = bpy.data.objects.new('sandali', me); bpy.context.scene.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    me.materials.append(materiale('cuoio', lin((96, 62, 40)), 0.7)); me.materials[0].use_backface_culling = False
    pesa(ob, base, rig, ('foot', 'ball', 'calf')); dico('sandali', len(V), 'vertici'); return ob


def cintura(rig, base, mis):
    me = bpy.data.meshes.new('cintura'); V, F = [], []; n, prof = 64, [(.016, .0), (.013, .006), (-.013, .006), (-.016, .0)]
    for z, o in prof:
        for i in range(n):
            a = 2 * math.pi * i / n
            V.append((math.cos(a) * (mis['vx'] + 0.031 + o), mis['cy'] + math.sin(a) * (mis['vy'] + 0.031 + o), mis['zv'] + z))
    F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(3) for i in range(n)]
    me.from_pydata(V, [], F); ob = bpy.data.objects.new('cintura', me); bpy.context.scene.collection.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(materiale('cintura', lin((86, 58, 38)), 0.55)); pesa(ob, base, rig); return ob


# di quanto scende e arretra il bacino di chi si siede, e lo sgabello
SEDUTA, SELLA = (0, 0.36, -0.375), dict(y=0.40, z=0.435, r=0.20)


def sgabello():
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=SELLA['r'], depth=0.06, location=(0, SELLA['y'], SELLA['z'] - 0.03)); return bpy.context.object


def siedi(rig, k=1.0):
    """il bacino sullo sgabello, i piedi a terra dov'erano"""
    for n in ('pelvis', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r'): rig.pose.bones[n].matrix_basis = Matrix()
    bpy.context.view_layer.update(); b = rig.pose.bones['pelvis']; b.matrix = Matrix.Translation(Vector(SEDUTA) * k) @ b.matrix
    bpy.context.view_layer.update(); piedi(rig)


def tunica(sp, base, rig):
    """Il rettangolo di lana: due teli cuciti, stretti dalla cintura."""
    B = rig.data.bones; H = max(v.co.z for v in base.data.vertices)
    for l, s in (('l', 1), ('r', -1)): gira(rig, 'upperarm_' + l, (s, 0, -0.32)); gira(rig, 'lowerarm_' + l, (s, 0, -0.32))
    spalla = rig.pose.bones['upperarm_l'].head.copy(); gomito = rig.pose.bones['lowerarm_l'].head.copy()
    anche = B['thigh_l'].head_local.z
    zv = anche + sp.get('vita', 0.115) * H / 1.7                # la vita (sotto il seno, nelle vesti femminili)
    ws = [v.co for v in base.data.vertices if abs(v.co.z - zv) < 0.015 and abs(v.co.x) < (0.19 if 'vita' in sp else 0.25)]
    vx = max(abs(c.x) for c in ws); y0, y1 = min(c.y for c in ws), max(c.y for c in ws)
    cy, vy = (y0 + y1) / 2, (y1 - y0) / 2
    pic = sp.get('piccolo', 1.0)                                # i bambini: scollo, giro manica e ampiezza in proporzione
    zalto = spalla.z + 0.085 * pic; largo = gomito.x * sp.get('largo', 0.86); zorlo = sp['orlo'] * H / 1.7
    lungo = zalto - zorlo + 0.10 * pic                                # 10 cm in più: lo sbuffo sopra la cintura
    passo = 0.0125; nx = int(2 * largo / passo); nz = int(lungo / passo)
    collo = sp.get('collo', 0.105); bracc = 0.25 * pic                                 # mezza apertura del collo, altezza del giro manica
    kv = int((zalto - zv + 0.07) / passo)                       # la riga che va sotto la cintura
    V, F = [], []
    cy_alto = spalla.y
    id_ = lambda s, i, k: s * (nx + 1) * (nz + 1) + k * (nx + 1) + i
    for s in (0, 1):
        for k in range(nz + 1):
            for i in range(nx + 1):
                x = -largo + 2 * largo * i / nx
                cala = 0.30 * max(0, abs(x) - spalla.x) + 0.055 * pic * ((min(abs(x), spalla.x) / spalla.x) ** 2 - 1)
                # i due teli nascono già cuciti: si aprono ad arco sotto la
                # cucitura delle spalle e si richiudono sui fianchi
                arco = math.sqrt(min(1, k * passo / 0.11))
                sotto = smooth(bracc, bracc + 0.12, k * passo)
                fianco = 1 - sotto * (abs(x) / largo) ** 8
                largh = 0.165 * (0.35 + 0.65 * pic) - 0.075 * pic * smooth(spalla.x, largo, abs(x)) * (1 - sotto)
                V.append((x, cy_alto + (cy - cy_alto) * smooth(0, 0.35, k * passo) + (-1 if s == 0 else 1) * largh * arco * fianco, zalto - cala - k * passo))
        for k in range(nz):
            for i in range(nx):
                q = (id_(s, i, k), id_(s, i + 1, k), id_(s, i + 1, k + 1), id_(s, i, k + 1))
                F.append(q if s else q[::-1])
    cuci = [(id_(0, i, 0), id_(1, i, 0)) for i in range(nx + 1) if abs(-largo + 2 * largo * i / nx) > collo]
    cuci += [(id_(0, i, k), id_(1, i, k)) for i in (0, nx) for k in range(int(bracc / passo), nz + 1)]
    def scollo(f):
        i, k = V[f[0]][0], (f[0] % ((nx + 1) * (nz + 1))) // (nx + 1) * passo
        x = sum(V[j][0] for j in f) / 4
        return abs(x) < collo and k < (0.075 if f[0] < len(V) // 2 else 0.035) * math.sqrt(1 - (x / collo) ** 2)
    F = [f for f in F if not scollo(f)]
    originali = F; unisci = {b: a for a, b in cuci}
    F = [tuple(unisci.get(i, i) for i in f) for f in F]
    me = bpy.data.meshes.new('veste'); me.from_pydata(V, [], F)
    riga = me.attributes.new('sotto', 'FLOAT', 'POINT')          # metri sotto il giro manica
    for i in range(len(V)): riga.data[i].value = (i % ((nx + 1) * (nz + 1))) // (nx + 1) * passo - bracc
    if 'sotto' in sp:                                            # le maniche e l'orlo della tunica di sotto spuntano dalla veste
        t2 = me.attributes.new('tinta2', 'FLOAT', 'POINT')
        for i, v in enumerate(V): t2.data[i].value = max(smooth(spalla.x + 0.028, spalla.x + 0.032, abs(v[0])) if riga.data[i].value < 0.02 else 0, smooth(lungo - 0.085, lungo - 0.080, riga.data[i].value + bracc))
    ob = bpy.data.objects.new('veste', me); bpy.context.scene.collection.objects.link(ob)
    uv = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        s = 0 if originali[p.index][0] < len(V) // 2 else 1
        for li in p.loop_indices:
            q = originali[p.index][li - p.loop_start] % (len(V) // 2)
            uv.data[li].uv = ((q % (nx + 1)) / nx * 0.49 + 0.5 * s + 0.005, 1 - (q // (nx + 1)) / nz * 0.99 - 0.005)
    # la cintura: la riga kv scorre dal rettangolo all'ellisse della vita
    fila = [id_(0, i, kv) for i in range(nx + 1)] + [id_(1, i, kv) for i in range(nx - 1, 0, -1)]
    ob.shape_key_add(name='Basis'); sk = ob.shape_key_add(name='cinta')
    for j, vi in enumerate(fila):
        a = -math.pi / 2 - math.pi / 2 + 2 * math.pi * (j + 0.5) / len(fila)      # da −x, davanti (−y), a +x, dietro
        # la stoffa in eccesso si arriccia sotto la cintura: 17 pieghe irregolari
        o = 0.017 + 0.013 * math.sin(17 * a + 1.1 * math.sin(3 * a) + 0.6 * math.sin(5 * a + 1))
        sk.data[vi].co = (math.cos(a) * (vx + o), cy + math.sin(a) * (vy + o), zv + 0.004 * math.sin(j * 0.9))
    sk.value = 0; sk.keyframe_insert('value', frame=8); sk.value = 1; sk.keyframe_insert('value', frame=38)
    g = ob.vertex_groups.new(name='spillo'); g.add(fila, 1.0, 'REPLACE')
    co = base.modifiers.new('collisione', 'COLLISION'); base.collision.thickness_outer = 0.004; base.collision.cloth_friction = 6
    cl = ob.modifiers.new('tessuto', 'CLOTH'); st = cl.settings
    st.quality = 7; st.mass = 0.25; st.air_damping = 2; st.tension_stiffness = st.compression_stiffness = 18
    st.shear_stiffness = 6; st.bending_stiffness = 0.08; st.vertex_group_mass = 'spillo'; st.pin_stiffness = 1
    cl.collision_settings.distance_min = 0.004; cl.collision_settings.collision_quality = 3
    chiavi = ['upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r']
    def segna(f):
        for n in chiavi: rig.pose.bones[n].rotation_mode = 'QUATERNION'; rig.pose.bones[n].keyframe_insert('rotation_quaternion', frame=f)
    segna(1); segna(40)
    for l, s in (('l', 1), ('r', -1)): gira(rig, 'upperarm_' + l, (s * 0.42, -0.12, -0.9)); gira(rig, 'lowerarm_' + l, (s * 0.16, -0.72, -0.66))
    segna(72); N = 95
    if sp.get('siede'):
        # si siede mentre la stoffa cade: la gonna si appoggia sullo sgabello e
        # sulle ginocchia, e la riga della cintura scende con il bacino
        N = 150; sg = sgabello(); sg.modifiers.new('c', 'COLLISION'); sg.collision.thickness_outer = 0.004; sg.collision.cloth_friction = 10
        giu = ob.shape_key_add(name='seduta', from_mix=False); d = Vector(SEDUTA)
        for vi in fila: giu.data[vi].co = ob.data.vertices[vi].co + d
        giu.value = 0; giu.keyframe_insert('value', frame=74); rig.pose.bones['pelvis'].rotation_mode = 'QUATERNION'
        for f in range(74, 119, 2):
            k = (f - 74) / 44; siedi(rig, k); giu.value = k; giu.keyframe_insert('value', frame=f)
            for n in ('pelvis', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r'):
                b = rig.pose.bones[n]; b.rotation_mode = 'QUATERNION'; b.keyframe_insert('rotation_quaternion', frame=f); b.keyframe_insert('location', frame=f)
        for c in ob.data.shape_keys.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            if 'seduta' in c.data_path:
                for q in c.keyframe_points: q.interpolation = 'LINEAR'
    ob['lunga'] = sp['orlo'] < 0.25
    cl.point_cache.frame_start = 1; cl.point_cache.frame_end = N
    sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, N
    dico('tunica', len(V), 'vertici, simulo')
    for f in range(1, N + 1):
        sc.frame_set(f)
        if f % 30 == 0: dico('  fotogramma', f)
    if sp.get('siede'): bpy.data.objects.remove(sg)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    P = [ob.matrix_world @ v.co for v in ev.data.vertices]
    ob.modifiers.clear(); ob.shape_key_clear(); ob.vertex_groups.clear()
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table()
    for v, p in zip(bm.verts, P): v.co = p
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    for _ in range(6):                                           # gli orli tagliati, senza dentini
        nuovi = [(v, (v.co * 2 + sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary), Vector())) / 4) for v in bm.verts
                 if v.is_boundary and sum(e.is_boundary for e in v.link_edges) == 2]
        for v, c in nuovi: v.co = c
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data); bm.free()
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(materiale('veste', lin(sp['lana']), 0.92))
    base.modifiers.remove(co)
    dico('tunica pronta', [round(x, 2) for x in (zv, vx, vy, zalto, zorlo, largo)])
    # l'inverso della posa: la veste torna alla posa di riposo del corpo, con i
    # pesi presi dalla pelle più vicina
    pesa(ob, base, rig)
    giu_ = SEDUTA if sp.get('siede') else (0, 0, 0)              # la cintura va dove sta il busto adesso
    return ob, dict(zv=zv + giu_[2], vx=vx, vy=vy, cy=cy + giu_[1])


SINISTRO = ('upperarm_l', 'lowerarm_l', 'hand_l', 'thumb', 'index', 'middle', 'ring', 'pinky')


def posa_oratore(rig, k=0.0, alto=0.0):
    """in piedi: il braccio sinistro piegato regge la toga, il destro è libero"""
    braccio(rig, 'l', 1, (0.235, -0.215, 1.13), (0.6, 0.6, -0.6)); orienta_mano(rig, 'l', (-0.25, -1, 0.10), 1, (0.1, 0, 1)); chiudi(rig, 'l', 1, 38, 14)


def toga(sp, base, rig, veste):
    """La toga: un telo avvolto da sinistra, dietro le spalle, sotto il braccio
    destro, di nuovo sopra la spalla sinistra. Tre lembi simulati insieme sopra
    la tunica: il corpo della toga, il «sinus» che ricade davanti in pieghe
    curve, il capo gettato sulla spalla che scende dietro. Il percorso è quello
    descritto dalle fonti; ampiezza e pieghe sono [ipotesi]."""
    from mathutils.bvhtree import BVHTree
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); posa_oratore(rig)
    braccio(rig, 'r', -1, rig.pose.bones['upperarm_r'].head + Vector((-0.40, -0.10, -0.22)), (-0.3, 0.9, 0))
    dg = bpy.context.evaluated_depsgraph_get()
    def solido(o, via=()):
        ev = o.evaluated_get(dg); V = [o.matrix_world @ v.co for v in ev.data.vertices]
        ix = {g.index for g in o.vertex_groups if g.name.startswith(via)} if via else set()
        fuori = {v.index for v in o.data.vertices if sum(g.weight for g in v.groups if g.group in ix) > 0.35}
        return V, [tuple(p.vertices) for p in ev.data.polygons if not any(i in fuori for i in p.vertices)]
    destro = ('upperarm_r', 'lowerarm_r', 'hand_r')
    caduti = []                                                  # i lembi già fermi: i successivi ci stanno sopra
    def albero(via):
        V, F = [], []
        for W, G in [solido(base, via), solido(veste, destro + SINISTRO)] + caduti:
            n = len(V); V += W; F += [tuple(i + n for i in f) for f in G]
        return BVHTree.FromPolygons(V, F)
    con, senza = albero(destro), albero(destro + SINISTRO)
    asse_y = 0.03
    def raggio(alb, f, z, massimo):
        d = Vector((math.cos(f), math.sin(f), 0)); o = Vector((0, asse_y, z)) + d * massimo
        h = alb.ray_cast(o, -d, massimo); return massimo - h[3] if h[0] else 0.05
    def punti(tab, f):
        for (a, *x), (b, *y) in zip(tab, tab[1:]):
            if a <= f <= b: t = smooth(a, b, f); return [u + (v - u) * t for u, v in zip(x, y)]
        return list(tab[-1][1:]) if f > tab[-1][0] else list(tab[0][1:])
    # l'orlo alto: angolo (0 sinistra, 90 dietro, 180 destra, 270 davanti) e punto
    sp_ = rig.pose.bones['upperarm_l'].head; k = sp_.z / 1.40
    ALTO = [(-32, .165, -.075, 1.43 * k), (10, .125, .010, 1.475 * k), (55, .075, .10, 1.44 * k), (100, -.03, .15, 1.33 * k), (150, -.16, .11, 1.19 * k), (195, -.185, -.02, 1.12 * k), (235, -.11, -.14, 1.12 * k), (275, .01, -.17, 1.23 * k), (300, .075, -.14, 1.35 * k), (318, .105, -.06, 1.465 * k)]
    r = np.random.default_rng(4)
    fasi = r.uniform(0, 6.28, 8)
    def onda(f, n): return 0.55 * math.sin(n * f + fasi[0]) + 0.30 * math.sin(n * 1.73 * f + fasi[1]) + 0.25 * math.sin(n * 0.57 * f + fasi[2])
    V, F, spillo, pezzo, uvs = [], [], [], [], []
    def lembo(quale, a0, a1, nu, fondo, nv, fuori, pieghe, amp):
        base_ = len(V); m = 70; R = np.zeros((nu + 1, m + 1)); A_ = np.zeros((nu + 1, m + 1)); Z = np.zeros((nu + 1, m + 1)); G_ = []
        for i in range(nu + 1):
            g = a0 + (a1 - a0) * i / nu; f = math.radians(g); alb = con if g < 60 else senza
            P = Vector(punti(ALTO, g))
            if 85 < g < 295: f0 = math.atan2(P.y - asse_y, P.x); q = Vector((0, asse_y, P.z)) + Vector((math.cos(f0), math.sin(f0), 0)) * raggio(senza, f0, P.z, 0.70)
            else: q = con.find_nearest(P)[0]
            q = q + (q - Vector((0, asse_y, q.z - 0.05))).normalized() * (0.010 + fuori); G_.append((f, g))
            ang0 = math.atan2(q.y - asse_y, q.x); dif = (f - ang0 + math.pi) % (2 * math.pi) - math.pi; zb = fondo(g)
            R[i, 0] = math.hypot(q.x, q.y - asse_y); A_[i, 0] = ang0; Z[i, 0] = q.z
            for j in range(1, m + 1):
                t = j / m; Z[i, j] = q.z + (zb - q.z) * t
                A_[i, j] = ang0 + dif * smooth(0, 0.25, t) + ((math.radians(66) * max(0, (g - 262) / 56) - math.radians(24) * max(0, (10 - g) / 42)) * smooth(0.30, 0.75, t) if quale == 'corpo' else 0)
                R[i, j] = max(R[i, j - 1] + 0.0006, raggio(alb, A_[i, j], Z[i, j], 0.70) + 0.014 + fuori + (0.022 * smooth(0.2, 0.5, t) if quale == 'corpo' and g < 14 else 0) if Z[i, j] < q.z - 0.004 else 0)
        # il telo non salta da una colonna all'altra: si prende il più sporgente dei vicini e si sfuma
        w = max(2, nu // 45); largo_ = np.max([np.pad(R, ((w, w), (0, 0)), 'edge')[k_:k_ + nu + 1] for k_ in range(2 * w + 1)], 0)
        for _ in range(3): largo_ = np.mean([np.pad(largo_, ((w, w), (0, 0)), 'edge')[k_:k_ + nu + 1] for k_ in range(2 * w + 1)], 0)
        sf = np.array([smooth(0.0, 0.12, j / m) for j in range(m + 1)]); R = R * (1 - sf) + np.maximum(largo_, 0) * sf
        for i in range(nu + 1):
            f, g = G_[i]; riga = []
            for j in range(m + 1):
                w_ = amp * smooth(0.0, 0.45, j / m); rr = R[i, j] + max(0, w_ * onda(f, pieghe) + w_ * 0.55)
                riga.append(Vector((math.cos(A_[i, j]) * rr, asse_y + math.sin(A_[i, j]) * rr, Z[i, j])))
            L = [0]
            for A, B in zip(riga, riga[1:]): L.append(L[-1] + (B - A).length)
            for j in range(nv + 1):
                x = L[-1] * j / nv; h = min(m - 1, max(0, int(np.searchsorted(L, x)) - 1)); t = (x - L[h]) / max(1e-6, L[h + 1] - L[h])
                V.append(tuple(riga[h].lerp(riga[h + 1], t))); pezzo.append((quale, L[-1] - x))
                if j == 0 or (j == 1 and quale == 'sinus'): spillo.append(base_ + i * (nv + 1) + j)
        for i in range(nu):
            for j in range(nv):
                a = base_ + i * (nv + 1) + j; F.append((a, a + nv + 1, a + nv + 2, a + 1))
    # la tunica e il corpo, fermi, fanno da appoggio; poi ogni lembo si appoggia
    # su quelli già caduti: insieme, urtandosi, ci mettevano mezz'ora
    def ferma(W, G, spesso, pieno=False):
        mm = bpy.data.meshes.new('fermo'); mm.from_pydata(W, [], G); f = bpy.data.objects.new('fermo', mm); bpy.context.scene.collection.objects.link(f)
        f.modifiers.new('c', 'COLLISION'); f.collision.thickness_outer = spesso; f.collision.cloth_friction = 12
        f.collision.use_culling = pieno; return f              # un telo aperto respinge da tutti e due i lati: col verso della normale risucchiava
    fermi = [ferma(*solido(o, via), 0.004, o == base) for o, via in ((base, destro), (veste, destro + SINISTRO))]
    rig.animation_data_clear(); sc = bpy.context.scene; N = 45; sc.frame_start, sc.frame_end = 1, N
    def cade(quale):
        nonlocal con, senza
        idx = [n for n, q in enumerate(pezzo) if q[0] == quale]; a, b = idx[0], idx[-1] + 1
        me = bpy.data.meshes.new(quale); me.from_pydata(V[a:b], [], [tuple(i - a for i in f) for f in F if a <= f[0] < b]); o = bpy.data.objects.new(quale, me); sc.collection.objects.link(o)
        o.vertex_groups.new(name='spillo').add([i - a for i in spillo if a <= i < b], 1.0, 'REPLACE')
        cl = o.modifiers.new('tessuto', 'CLOTH'); st = cl.settings
        st.quality = 5; st.mass = 0.30; st.air_damping = 3; st.tension_stiffness = st.compression_stiffness = 20; st.shear_stiffness = 6; st.bending_stiffness = 0.12
        st.vertex_group_mass = 'spillo'; st.pin_stiffness = 1; cl.collision_settings.distance_min = 0.004; cl.collision_settings.collision_quality = 2
        cl.point_cache.frame_start = 1; cl.point_cache.frame_end = N
        for f in range(1, N + 1): sc.frame_set(f)
        ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); W = [v.co.copy() for v in ev.data.vertices]
        for n, p in enumerate(W): V[a + n] = tuple(p)
        G = [tuple(q.vertices) for q in o.data.polygons]; bpy.data.objects.remove(o); fermi.append(ferma(W, G, 0.005)); caduti.append((W, G)); con, senza = albero(destro), albero(destro + SINISTRO); dico('  caduto', quale, len(W), 'vertici')
    H = max(v.co.z for v in base.data.vertices) / 1.7
    lembo('corpo', -32, 318, 190, lambda g: H * punti([(-32, .34), (20, .30), (90, .14), (180, .10), (270, .10), (318, .16)], g)[0], 60, 0, 15, 0.030); cade('corpo')
    lembo('sinus', 95, 316, 120, lambda g: H * punti([(95, 1.16), (150, .84), (200, .62), (238, .56), (275, .74), (300, 1.02), (316, 1.30)], g)[0], 34, 0.008, 10, 0.022); cade('sinus')
    # il capo: sale dal petto, passa sulla spalla, cade dietro
    base_ = len(V); nu, nv = 24, 66
    for i in range(nu + 1):
        u = i / nu; x = 0.060 + 0.125 * u; riga = []
        for y, z in ((-.16, 1.24), (-.13, 1.34), (-.09, 1.42), (-.03, 1.50), (.03, 1.51), (.09, 1.46), (.14, 1.38)):
            p = Vector((x, y, z * k)); q = con.find_nearest(p); n = (q[0] - Vector((0.10, asse_y, 1.36 * k))).normalized(); riga.append(q[0] + n * 0.014)
        z = riga[-1].z; yy = riga[-1].y; zb = H * (0.36 + 0.22 * u)
        for j in range(1, 41):
            zz = z + (zb - z) * j / 40; f = math.atan2(0.15, x); s_ = raggio(con, f, zz, 0.70)
            yy = max(yy, asse_y + math.sin(f) * s_ + 0.018); riga.append(Vector((x + 0.02 * u * j / 40, yy + 0.014 * (1 + math.sin(u * 21 + 1)) * smooth(0, 12, j), zz)))
        L = [0]
        for A, B in zip(riga, riga[1:]): L.append(L[-1] + (B - A).length)
        for j in range(nv + 1):
            x_ = L[-1] * j / nv; h = min(len(riga) - 2, max(0, int(np.searchsorted(L, x_)) - 1)); t = (x_ - L[h]) / max(1e-6, L[h + 1] - L[h])
            V.append(tuple(riga[h].lerp(riga[h + 1], t))); pezzo.append(('capo', L[-1] - x_))
            if L[-1] * j / nv < 0.36: spillo.append(base_ + i * (nv + 1) + j)
    for i in range(nu):
        for j in range(nv): a = base_ + i * (nv + 1) + j; F.append((a, a + 1, a + nv + 2, a + nv + 1))
    cade('capo')
    for f in fermi: bpy.data.objects.remove(f)
    me = bpy.data.meshes.new('toga'); me.from_pydata(V, [], F); ob = bpy.data.objects.new('toga', me); sc.collection.objects.link(ob)
    orlo = me.attributes.new('orlo', 'FLOAT', 'POINT')
    for i, (q, d) in enumerate(pezzo): orlo.data[i].value = d if q in ('sinus', 'capo') else 1.0
    me.materials.append(materiale('toga', lin(sp['lana']), 0.92))
    for p in me.polygons: p.use_smooth = True
    pesa(ob, base, rig, ('pelvis', 'spine', 'clavicle_l', 'upperarm_l'))
    return ob


def foto(file, occhio, mira, w=700, h=1000, campioni=40, lente=70):
    sc = bpy.context.scene
    for o in [o for o in bpy.data.objects if o.type in ('LIGHT', 'CAMERA')]: bpy.data.objects.remove(o)
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); c.data.lens = lente
    c.location = occhio; c.rotation_euler = (Vector(mira) - Vector(occhio)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
    for pos, e, d, col in (((-1.6, -2.4, 2.8), 130, 0.9, (1, .93, .84)), ((2.4, -1.2, 1.6), 30, 1.8, (.8, .9, 1)), ((0.6, 2.2, 2.6), 35, 0.8, (1, .95, .9))):
        L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = d; L.color = col
        o = bpy.data.objects.new('l', L); sc.collection.objects.link(o); o.location = pos
        o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.16, 0.15, 0.14, 1)
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = campioni; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = file
    sc.view_settings.view_transform = 'AgX'
    bpy.ops.render.render(write_still=True); dico('foto', file)


def attivo(*ob):
    bpy.ops.object.select_all(action='DESELECT')
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active = ob[-1]


def togli_coperto(base, vesti, giri=2):
    """Via la pelle che sta sotto la veste: non si vede e pesa."""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); ev = base.evaluated_get(dg)
    alb = [BVHTree.FromObject(o, dg) for o in vesti]
    cop = [any(b.ray_cast(v.co + v.normal * 0.001, v.normal, 0.20)[0] for b in alb) for v in ev.data.vertices]
    bm = bmesh.new(); bm.from_mesh(base.data); bm.verts.ensure_lookup_table()
    for _ in range(giri): cop = [cop[v.index] and all(cop[e.other_vert(v).index] for e in v.link_edges) for v in bm.verts]
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if cop[v.index]], context='VERTS')
    bm.to_mesh(base.data); bm.free(); dico('pelle rimasta', len(base.data.vertices), 'vertici')


def cuoci(ob, tipo, lato, da=None, campioni=8, raggio=(0.012, 0.03)):
    """Cuoce normali o ombre di contatto in una immagine, dal modello fitto."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = campioni
    im = bpy.data.images.new(ob.name + '-' + tipo.lower(), lato, lato)
    if tipo != 'DIFFUSE': im.colorspace_settings.name = 'Non-Color'
    n = ob.data.materials[0].node_tree.nodes; t = n.new('ShaderNodeTexImage'); t.image = im
    for x in n: x.select = False
    t.select = True; n.active = t
    # il resto della figura non deve fare ombra: lascerebbe macchie sulla stoffa
    via = [o for o in bpy.data.objects if o.type == 'MESH' and o not in (ob, da) and not o.hide_render]
    for o in via: o.hide_render = True
    if da: attivo(da, ob)
    else: attivo(ob)
    bpy.ops.object.bake(type=tipo, use_selected_to_active=bool(da), cage_extrusion=raggio[0], max_ray_distance=raggio[1], margin=8)
    for o in via: o.hide_render = False
    # i punti che il raggio ha mancato restano neri: normale piatta, niente ombra
    a = np.array(im.pixels[:], dtype=np.float32).reshape(-1, 4); buco = a[:, :3].sum(1) < 0.02
    if tipo == 'NORMAL': buco |= a[:, 2] < 0.35; a[buco, :3] = (0.5, 0.5, 1)
    if tipo == 'AO':                                             # dove il raggio non trova niente: la media di quello che c'è intorno
        L = im.size[0]; v = np.where(buco, 0, a[:, 0]).reshape(L, L); w = (~buco).reshape(L, L).astype(np.float32)
        for _ in range(3):
            for asse in (0, 1):
                v = sum(np.roll(v, k, asse) for k in range(-4, 5)); w = sum(np.roll(w, k, asse) for k in range(-4, 5))
            v /= 81; w /= 81
        liscio = np.where(w > 0.02, v / np.maximum(w, 1e-6), 0.72).reshape(-1); a[:, :3] = (liscio if raggio[0] < 0.01 else np.where(buco, liscio, a[:, 0]))[:, None]
    dico('cottura', tipo, 'punti mancati', round(100 * buco.mean(), 1), '%')
    im.pixels.foreach_set(a.ravel()); im.update()
    n.remove(t); im.pack(); return im


def collega_normali(m, im):
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    for k in list(b.inputs['Normal'].links): l.remove(k)
    t = n.new('ShaderNodeTexImage'); t.image = im; nm = n.new('ShaderNodeNormalMap')
    l.new(t.outputs['Color'], nm.inputs['Color']); l.new(nm.outputs['Normal'], b.inputs['Normal'])


def alleggerisci(sp, veste, triangoli=7000, lato=1024):
    """La veste del sito: pochi triangoli, le pieghe nella normal map e le ombre
    fra le pieghe nel colore."""
    alta = veste.copy(); alta.data = veste.data.copy(); alta.name = 'alta'; bpy.context.scene.collection.objects.link(alta)
    sm = alta.modifiers.new('s', 'SUBSURF'); sm.levels = sm.render_levels = 1
    d = veste.modifiers.new('d', 'DECIMATE'); d.ratio = triangoli / (2 * len(veste.data.polygons))
    with bpy.context.temp_override(object=veste, active_object=veste): 
        bpy.ops.object.modifier_move_to_index(modifier='d', index=0); bpy.ops.object.modifier_apply(modifier='d')
    # le UV del telaio si strappano dove la riduzione attraversa una cucitura
    attivo(veste); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=0.006); bpy.ops.object.mode_set(mode='OBJECT')
    m = veste.data.materials[0]
    strati = 'orlo' in veste.data.attributes; vicino = (0.005, 0.012) if strati or veste.get('lunga') else (0.012, 0.03)      # fra due strati il raggio lungo prende quello sbagliato
    nor = cuoci(veste, 'NORMAL', lato, alta, 8, vicino); ao = cuoci(veste, 'AO', lato, alta, 24, vicino); bordo = None
    if strati:                                                   # la striscia di porpora
        q = bpy.data.materials.new('maschera'); q.use_nodes = True; nq, lq = q.node_tree.nodes, q.node_tree.links
        t = nq.new('ShaderNodeAttribute'); t.attribute_name = 'orlo'; c = nq.new('ShaderNodeMath'); c.operation = 'LESS_THAN'; c.inputs[1].default_value = 0.07
        e = nq.new('ShaderNodeEmission'); lq.new(t.outputs['Fac'], c.inputs[0]); lq.new(c.outputs[0], e.inputs['Strength']); lq.new(e.outputs[0], nq['Material Output'].inputs['Surface'])
        veste.data.materials[0] = q; im = cuoci(veste, 'EMIT', lato, None, 4); veste.data.materials[0] = m; bordo = np.clip(np.array(im.pixels[:], dtype=np.float32).reshape(-1, 4)[:, :1], 0, 1); bpy.data.images.remove(im)
    if 'tinta2' in veste.data.attributes:
        q = bpy.data.materials.new('maschera'); q.use_nodes = True; nq, lq = q.node_tree.nodes, q.node_tree.links
        t = nq.new('ShaderNodeAttribute'); t.attribute_name = 'tinta2'; e = nq.new('ShaderNodeEmission'); lq.new(t.outputs['Fac'], e.inputs['Strength']); lq.new(e.outputs[0], nq['Material Output'].inputs['Surface'])
        alta.data.materials.clear(); alta.data.materials.append(q); im = cuoci(veste, 'EMIT', lato, alta, 4, vicino); due = np.clip(np.array(im.pixels[:], dtype=np.float32).reshape(-1, 4)[:, :1], 0, 1); bpy.data.images.remove(im)
    else: due = None
    bpy.data.objects.remove(alta, do_unlink=True)
    a = np.array(ao.pixels[:], dtype=np.float32).reshape(-1, 4)[:, :1]; a = 0.6 + 0.4 * a if strati else a; rng = np.random.default_rng(79)
    lana = np.array([c / 255 for c in sp['lana']], dtype=np.float32)
    # farina e uso: macchie larghe appena accennate [ipotesi]
    g = rng.random((17, 17)); i = np.linspace(0, 15.999, lato); i0 = i.astype(int); f = i - i0; f = f * f * (3 - 2 * f)
    r = g[i0] * (1 - f[:, None]) + g[i0 + 1] * f[:, None]; r = r[:, i0] * (1 - f) + r[:, i0 + 1] * f
    trama = 1 + 0.05 * (r.reshape(-1, 1) - 0.5) + 0.035 * (rng.random((lato * lato, 1)) - 0.5)
    ombra = (0.55 + 0.45 * a) ** (1 / 1.5); fredda = np.array([1, 1, 1]) * ombra + (1 - ombra) * np.array([0.10, 0.05, 0])
    if due is not None: lana = lana * (1 - due) + np.array(sp['sotto'], dtype=np.float32) / 255 * due
    if bordo is not None: lana = lana * (1 - bordo) + np.array([112, 34, 52], dtype=np.float32) / 255 * bordo
    px = np.ones((lato * lato, 4), dtype=np.float32); px[:, :3] = np.clip(lana * fredda * trama, 0, 1)
    col = bpy.data.images.new(veste.name + '-colore', lato, lato); col.pixels.foreach_set(px.ravel()); col.update(); col.pack()
    n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = col
    l.new(t.outputs['Color'], n['Principled BSDF'].inputs['Base Color']); collega_normali(m, nor)
    dico('veste leggera', len(veste.data.polygons), 'triangoli')


def orienta_mano(rig, l, verso, lato, pollice=None):
    """dita verso «verso»; il pollice guarda il centro (palmo in basso) o dove
    dice «pollice»"""
    gira(rig, 'hand_' + l, verso)
    pb = rig.pose.bones; asse = Vector(verso).normalized()
    ora = pb['index_01_' + l].head - pb['pinky_01_' + l].head; ora = (ora - asse * ora.dot(asse)).normalized()
    vuole = Vector(pollice or (-lato, 0, 0)); vuole = (vuole - asse * vuole.dot(asse)).normalized()
    ang = ora.angle(vuole) * (1 if ora.cross(vuole).dot(asse) > 0 else -1); h = pb['hand_' + l]
    h.matrix = Matrix.Translation(h.head) @ Matrix.Rotation(ang, 4, asse) @ Matrix.Translation(-h.head) @ h.matrix
    bpy.context.view_layer.update()


def braccio(rig, l, lato, polso, gomito_verso):
    """due ossa verso il polso voluto, con il gomito dalla parte indicata"""
    pb = rig.pose.bones; bpy.context.view_layer.update()
    A = pb['upperarm_' + l].head.copy(); a = pb['upperarm_' + l].length; b = pb['lowerarm_' + l].length
    v = Vector(polso) - A; d = min(v.length, (a + b) * 0.995); u = v.normalized()
    x = (a * a + d * d - b * b) / (2 * d); h = math.sqrt(max(0, a * a - x * x))
    q = Vector(gomito_verso); q = (q - u * q.dot(u)).normalized(); G = A + u * x + q * h
    gira(rig, 'upperarm_' + l, G - A); gira(rig, 'lowerarm_' + l, A + u * d - pb['lowerarm_' + l].head)


def piedi(rig, sposta=None):
    """i piedi restano a terra dov'erano, qualunque cosa faccia il bacino;
    sposta = {'l': (x, y, z)} per alzarne uno"""
    pb = rig.pose.bones
    for l in 'lr':
        A = pb['thigh_' + l].head.copy(); P = rig.data.bones['foot_' + l].head_local + Vector((sposta or {}).get(l, (0, 0, 0))); a, b = pb['thigh_' + l].length, pb['calf_' + l].length
        v = P - A; d = min(v.length, (a + b) * 0.999); u = v.normalized(); x = (a * a + d * d - b * b) / (2 * d); hh = math.sqrt(max(0, a * a - x * x))
        q = Vector((0, -1, 0)); q = (q - u * q.dot(u)).normalized(); K = A + u * x + q * hh
        gira(rig, 'thigh_' + l, K - A); gira(rig, 'calf_' + l, P - pb['calf_' + l].head)
        pb['foot_' + l].matrix = Matrix.Translation(pb['foot_' + l].head) @ rig.data.bones['foot_' + l].matrix_local.to_3x3().to_4x4(); bpy.context.view_layer.update()


def ruota(rig, osso, *giri):
    """ruota l'osso attorno alla sua testa: coppie (gradi, asse del mondo)"""
    b = rig.pose.bones[osso]; h = b.head.copy(); R = Matrix.Identity(4)
    for g, asse in giri: R = R @ Matrix.Rotation(math.radians(g), 4, asse)
    b.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ b.matrix; bpy.context.view_layer.update()


def chiudi(rig, l, lato, gradi, pollice):
    """piega le dita, ogni falange dello stesso angolo"""
    pb = rig.pose.bones
    for b in [b for b in pb if b.name.endswith('_' + l) and b.name.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb')]:
        asse = (pb['pinky_01_' + l].head - pb['index_01_' + l].head).normalized() * lato
        ruota(rig, b.name, (pollice if b.name.startswith('thumb') else gradi, asse))


def anima(rig, nome, durata, posa, fps=24, passo=2):
    """scrive il gesto: posa(k) mette lo scheletro in posa, k da 0 a 1"""
    sc = bpy.context.scene; sc.render.fps = fps; n = round(fps * durata); sc.frame_start, sc.frame_end = 0, n
    rig.animation_data_clear(); pb = rig.pose.bones; vis = [m for o in rig.children for m in o.modifiers]
    for m in vis: m.show_viewport = False
    for f in range(0, n + 1, passo):
        for b in pb: b.matrix_basis = Matrix()
        bpy.context.view_layer.update(); posa((f % n) / n)
        for b in pb:
            b.rotation_mode = 'QUATERNION'; b.keyframe_insert('rotation_quaternion', frame=f)
            if b.name == 'pelvis': b.keyframe_insert('location', frame=f)
    rig.animation_data.action.name = nome
    for m in vis: m.show_viewport = True
    dico('gesto', nome, n, 'fotogrammi')


def busto(rig, k, avanti, guarda, giro=0):
    """respiro e peso da una gamba all'altra, schiena piegata, testa girata;
    guarda = (gradi in basso, gradi verso la propria sinistra)"""
    pb = rig.pose.bones; t = 2 * math.pi * k
    pb['pelvis'].matrix = Matrix.Translation((0.010 * math.sin(t), -0.006 * math.cos(t), -0.004)) @ pb['pelvis'].matrix; bpy.context.view_layer.update()
    for o in ('spine_01', 'spine_02', 'spine_03'): ruota(rig, o, (avanti / 3 + 0.5 * math.sin(2 * t), 'X'), (giro / 3, 'Z'))
    ruota(rig, 'neck_01', (guarda[0] * 0.4 - avanti * 0.4, 'X'), (guarda[1] * 0.4, 'Z'))
    ruota(rig, 'head', (guarda[0] * 0.6 - avanti * 0.4, 'X'), (guarda[1] * 0.6, 'Z'))
    piedi(rig)


def tappe(k, *punti):
    """valore fra le tappe (k, valore), con partenze e arrivi morbidi"""
    for (a, x), (b, y) in zip(punti, punti[1:]):
        if a <= k <= b:
            m = smooth(a, b, k)
            return Vector(x).lerp(Vector(y), m) if hasattr(x, '__len__') else x + (y - x) * m
    return punti[-1][1]


def vaso(nome, profilo, colore, n=28, ansa=None):
    """un recipiente tornito (raggio, altezza), con l'ansa sul lato −x"""
    V = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in profilo for i in range(n)]
    F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(profilo) - 1) for i in range(n)]
    if ansa:
        (z0, z1, sporge, r0), m, o = ansa, 12, len(V)
        for j in range(m + 1):
            a = math.pi * j / m; c = Vector((-r0 - sporge * math.sin(a) ** 0.7, 0, z0 + (z1 - z0) * (0.5 - 0.5 * math.cos(a))))
            d = Vector((-math.cos(a), 0, math.sin(a) + 1e-3)).normalized(); lato = Vector((0, 1, 0)); su = d.cross(lato)
            V += [tuple(c + lato * 0.009 * math.cos(2 * math.pi * i / 8) + su * 0.005 * math.sin(2 * math.pi * i / 8)) for i in range(8)]
        F += [(o + j * 8 + i, o + j * 8 + (i + 1) % 8, o + (j + 1) * 8 + (i + 1) % 8, o + (j + 1) * 8 + i) for j in range(m) for i in range(8)]
    me = bpy.data.meshes.new(nome); me.from_pydata(V, [], F); ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(materiale(nome, lin(colore), 0.75)); return ob


def impugna(rig, ob, osso, posto):
    """lega un oggetto rigido a un osso: «posto» è dove sta adesso, in posa"""
    M = rig.data.bones[osso].matrix_local @ rig.pose.bones[osso].matrix.inverted() @ posto
    ob.data.transform(M); g = ob.vertex_groups.new(name=osso); g.add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
    ob.parent = rig; md = ob.modifiers.new('scheletro', 'ARMATURE'); md.object = rig


# la coppa sul bancone, nel sistema dell'oste (che guarda −y)
COPPA = Vector((0.085, -0.50, 0.95))


def versa(rig, base):
    """L'oste alza la brocca, versa nella coppa, la posa e guarda il cliente.
    Scritto a mano [regia]; brocca e coppa sono forme comuni [ipotesi]."""
    posa_, alto = Vector((-0.235, -0.44, 1.07)), Vector((-0.035, -0.50, 1.195))
    def in_posa(tutto):
        k = min(1.0, tutto * 1.5)                                  # versa nei primi due terzi, poi guarda la strada
        strada = tappe(tutto, (0, 0.0), (0.70, 0.0), (0.77, 1.0), (0.90, 1.0), (0.98, 0.0), (1, 0.0))
        g = tappe(k, (0, posa_), (0.14, posa_), (0.30, alto), (0.66, alto), (0.82, posa_), (1, posa_))
        inclina = tappe(k, (0, 0.0), (0.24, 0.0), (0.38, 72.0), (0.56, 80.0), (0.68, 0.0), (1, 0.0))
        giu = tappe(k, (0, 2.0), (0.10, 2.0), (0.24, 24.0), (0.68, 26.0), (0.86, 2.0), (1, 2.0))
        busto(rig, tutto, 5 + giu * 0.12, (giu - 3 * strada, tappe(k, (0, 0.0), (0.24, 4.0), (0.68, 4.0), (0.86, 0.0), (1, 0.0)) + 32 * strada))
        a = math.radians(inclina); su = Vector((math.sin(a), 0, math.cos(a)))
        # la presa sta fra il palmo e le dita: il polso è 9 cm più indietro
        mano = Vector((0.16, -1, -0.05)).normalized(); palmo = su.cross(mano).normalized()
        if palmo.x * math.cos(a) - palmo.z * math.sin(a) < 0: palmo = -palmo
        braccio(rig, 'r', -1, g - mano * 0.085 - palmo * 0.030, (-0.75, 0.35, -0.6)); orienta_mano(rig, 'r', mano, -1, su); chiudi(rig, 'r', -1, 58, 24)
        m2 = Vector((-0.10, -1, -0.10)).normalized()
        braccio(rig, 'l', 1, COPPA + Vector((0.080, 0.080, 0.045)), (0.75, 0.35, -0.6)); orienta_mano(rig, 'l', m2, 1, (0.1, 0, 1)); chiudi(rig, 'l', 1, 30, 10)
        return g, su
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); g, _ = in_posa(0)
    brocca = vaso('brocca', [(0, .002), (.036, 0), (.040, .004), (.060, .045), (.066, .085), (.056, .125), (.034, .155), (.032, .172), (.042, .192), (.044, .196), (.039, .193), (.028, .170), (.030, .150)], (168, 98, 62), ansa=(0.07, 0.175, 0.045, 0.045))
    impugna(rig, brocca, 'hand_r', Matrix.Translation(g + Vector((0.084, 0, -0.12))))
    coppa = vaso('coppa', [(0, .004), (.022, 0), (.024, .008), (.036, .028), (.043, .060), (.044, .064), (.041, .062), (.033, .030), (0, .014)], (176, 84, 54))
    radice = next(b.name for b in rig.data.bones if not b.parent); impugna(rig, coppa, radice, Matrix.Translation(COPPA))
    vino = vaso('vino', [(0, .047), (.0375, .0465)], (72, 14, 20)); impugna(rig, vino, radice, Matrix.Translation(COPPA)); vino.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.12
    anima(rig, 'versa', 10.5, in_posa)


def attende(rig, base):
    """Il cliente aspetta: una mano sul bancone, guarda la coppa, l'oste, la
    strada. Scritto a mano [regia]."""
    def in_posa(k):
        su = tappe(k, (0, 16.0), (0.30, 18.0), (0.38, 1.0), (0.58, 0.0), (0.66, 4.0), (0.84, 4.0), (0.94, 16.0), (1, 16.0))
        lato = tappe(k, (0, 0.0), (0.58, 0.0), (0.68, 34.0), (0.82, 30.0), (0.94, 0.0), (1, 0.0))
        busto(rig, k, 4, (su, lato), lato * 0.12)
        braccio(rig, 'l', 1, (0.20, -0.42, 0.968), (0.8, 0.45, -0.45))
        batte = 5 * max(0, math.sin(2 * math.pi * 12 * k)) if 0.10 < k < 0.27 else 0     # le dita tamburellano
        orienta_mano(rig, 'l', (-0.30, -1, -0.10), 1); chiudi(rig, 'l', 1, 6 + batte, 4)
        spalla = rig.pose.bones['upperarm_r'].head
        braccio(rig, 'r', -1, spalla + Vector((-0.085, -0.06, -0.50)), (-0.3, 0.9, 0)); orienta_mano(rig, 'r', (0.04, -0.12, -1), -1, (0.25, -1, 0)); chiudi(rig, 'r', -1, 17, 9)
    anima(rig, 'attende', 9.0, in_posa)


def pesta(rig, base):
    """Il fullone pesta i panni nella vaschetta, un piede dopo l'altro, con le
    mani sui muretti ai lati; ogni quattro giri si ferma e riprende fiato. Scritto a mano [regia]."""
    def in_posa(k):
        sec = k * 9.2; t = 2 * math.pi * sec / 1.7 if sec < 6.8 else 0.0; pb = rig.pose.bones
        s = math.sin(t) * smooth(0, 0.5, sec) * (1 - smooth(6.3, 6.8, sec)); pausa = smooth(6.7, 7.5, sec) * (1 - smooth(8.4, 9.2, sec)); fiato = math.sin(2 * math.pi * 3 * k)
        pb['pelvis'].matrix = Matrix.Translation((0.035 * s, -0.02, -0.045 + 0.018 * abs(s))) @ pb['pelvis'].matrix; bpy.context.view_layer.update()
        ruota(rig, 'spine_01', (5, 'X'), (-3 * s, 'Y'), (3 * s, 'Z')); ruota(rig, 'spine_02', (4 - 5 * pausa + 0.8 * fiato, 'X')); ruota(rig, 'spine_03', (3, 'X'), (2.5 * s, 'Y'))
        ruota(rig, 'neck_01', (4, 'X')); ruota(rig, 'head', (10 + 2 * math.cos(2 * t) - 17 * pausa, 'X'), (5 * s + 26 * pausa, 'Z'))
        # peso a sinistra (+x): si alza il destro, e viceversa
        su = lambda v: 0.17 * max(0, v) ** 0.8
        piedi(rig, {'r': (0, -0.05 * max(0, s), su(s)), 'l': (0, -0.05 * max(0, -s), su(-s))})
        for l, lato in (('l', 1), ('r', -1)):
            braccio(rig, l, lato, (lato * 0.43, -0.13, 1.005), (lato * 0.5, 0.8, 0.0)); orienta_mano(rig, l, (lato * 0.25, -1, -0.30), lato); chiudi(rig, l, lato, 20, 10)
    anima(rig, 'pesta', 9.2, in_posa)


# dove il ferro sta sull'incudine, nel sistema del fabbro (che guarda −y)
FERRO = Vector((-0.04, -0.50, 0.80))


def martella(rig, base):
    """Tre colpi, il fabbro gira il ferro, altri due, poi si raddrizza e guarda
    la strada. Scritto a mano
    [regia]; martello e tenaglia sono forme comuni [ipotesi]."""
    durata = 8.0; colpi = (0.5, 1.3, 2.1, 4.3, 5.1)              # secondi: gli stessi di COLPI in src/scene/officina.js
    def in_posa(k):
        # quota del martello: sale piano, cade in fretta, rimbalza
        su = 0.0; sec = k * durata
        for c in colpi:
            if c - 0.47 <= sec <= c: su = max(su, smooth(c - 0.47, c - 0.18, sec) * (1 - smooth(c - 0.162, c, sec)))
            elif c < sec < c + 0.18: su = max(su, 0.12 * math.sin(math.pi * (sec - c) / 0.18))
        riposo = tappe(sec, (0, 0.0), (2.32, 0.0), (2.75, 1.0), (3.35, 1.0), (3.8, 0.0), (durata, 0.0))
        pausa = tappe(sec, (0, 0.0), (5.4, 0.0), (6.1, 1.0), (7.2, 1.0), (durata, 0.0))
        su = max(su, 0.16 * riposo, 0.08 * pausa); gira_ = 40 * riposo
        busto(rig, k, 13 - 6 * su - 6 * pausa, (24 - 24 * pausa, -28 * pausa), -8 * su)
        a = math.radians(4 + 62 * su); dir_ = Vector((0.10, -math.cos(a), math.sin(a))).normalized()       # il manico, dalla mano alla testa
        g = Vector((-0.07, -0.31, 0.875)) + Vector((-0.07, 0.10, 0.70)) * su
        # il manico passa nel pugno: pollice verso la testa del martello
        avambr = Vector((0.55, -0.55, -0.30 + 0.5 * su)); avambr = (avambr - dir_ * avambr.dot(dir_)).normalized(); palmo = dir_.cross(avambr).normalized()
        braccio(rig, 'r', -1, g - avambr * 0.085 - palmo * 0.028, (-0.8, 0.5, -0.4)); orienta_mano(rig, 'r', avambr, -1, dir_); chiudi(rig, 'r', -1, 66, 30)
        g2 = Vector((0.20, -0.26, 0.86)); d2 = (FERRO - g2).normalized()                                  # la tenaglia, tenuta con la sinistra
        av2 = Vector((-0.10, -0.45, -0.90)).normalized(); p2 = av2.cross(d2).normalized()
        q = Matrix.Rotation(math.radians(gira_), 3, d2); av2 = q @ av2; p2 = q @ p2
        braccio(rig, 'l', 1, g2 - av2 * 0.085 - p2 * 0.028, (0.8, 0.5, -0.4)); orienta_mano(rig, 'l', av2, 1, d2); chiudi(rig, 'l', 1, 62, 28)
        return g, dir_, g2, d2
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); g, d, g2, d2 = in_posa(colpi[0] / durata)
    def asse(p, z, x=(0, 0, 1)):                                  # sistema con z lungo il manico e x verso il basso
        z = Vector(z).normalized(); x = Vector(x); x = (x - z * x.dot(z)).normalized(); y = z.cross(x)
        return Matrix.Translation(p) @ Matrix((x, y, z)).transposed().to_4x4()
    manico = vaso('manico', [(0, -.11), (.013, -.11), (.014, 0), (.012, .20), (0, .20)], (118, 84, 54), 10); impugna(rig, manico, 'hand_r', asse(g, d))
    testa = vaso('testa', [(0, -.055), (.021, -.055), (.024, -.045), (.021, 0), (.024, .045), (.021, .055), (0, .055)], (70, 68, 66), 8)
    testa.data.transform(Matrix.Translation((0, 0, 0.185)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')); impugna(rig, testa, 'hand_r', asse(g, d))
    L = (FERRO - g2).length
    for k in (-1, 1):
        t = vaso('tenaglia', [(0, -.10), (.006, -.10), (.006, 0), (.007, L * .72), (.005, L), (0, L)], (62, 60, 58), 8)
        for v in t.data.vertices: v.co.y += k * (0.011 if v.co.z < L * 0.6 else 0.011 * (1 - 1.6 * (v.co.z / L - 0.6)))
        impugna(rig, t, 'hand_l', asse(g2, d2))
    ferro = vaso('rovente', [(0, L - .03), (.011, L - .03), (.011, L + .13), (0, L + .13)], (255, 110, 30), 6); impugna(rig, ferro, 'hand_l', asse(g2, d2))
    b = ferro.data.materials[0].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, 0.18, 0.03, 1); b.inputs['Emission Strength'].default_value = 1.0
    print('TESTA', [round(x, 3) for x in (asse(g, d) @ Vector((-0.055, 0, 0.185)))])
    anima(rig, 'martella', durata, in_posa, passo=1)


def feltra(rig, base):
    """Il feltraio fa rotolare la lana pressata sul banco: cinque andate e
    ritorni, poi preme, si raddrizza e guarda la strada. Scritto a mano
    [regia]. Il rotolo lo muove src/scene/feltro.js, con gli stessi numeri (ROTOLO)."""
    durata, giro, giri, corsa, r, piano = 9.6, 1.2, 5, 0.065, 0.052, 0.866; fine = giro * giri
    def in_posa(k):
        sec = k * durata; m = smooth(0, 0.5, sec) * (1 - smooth(fine - 0.5, fine, sec)); d = corsa * math.sin(2 * math.pi * sec / giro) * m
        pausa = smooth(fine + 0.3, fine + 1.2, sec) * (1 - smooth(durata - 1.0, durata, sec)); u = d / corsa
        rig.pose.bones['pelvis'].matrix = Matrix.Translation((0, -0.02 - 0.012 * u, -0.008)) @ rig.pose.bones['pelvis'].matrix; bpy.context.view_layer.update()
        busto(rig, k, 19 + 4 * u - 8 * pausa, (15 - 24 * pausa, -24 * pausa), 0); piedi(rig)
        for l, s in (('l', 1), ('r', -1)):                        # la mano va il doppio del rotolo, che rotola senza strisciare
            braccio(rig, l, s, (s * 0.145, -0.50 - 2 * d + 0.105, piano + 2 * r + 0.034), (s * 0.85, 0.45, -0.35))
            orienta_mano(rig, l, (-s * 0.12, -1, -0.10), s); chiudi(rig, l, s, 9 + 5 * abs(u), 5)
    anima(rig, 'feltra', durata, in_posa)


# il dolio, nel sistema del lavorante (che guarda −y): lo stesso di DOLIO in
# src/scene/garum.js. PERNO: dove la pertica passa per la bocca
DOLIO = Vector((0.0, -0.84, 0.0)); PERNO = Vector((0.0, -0.70, 1.00))


def rimesta(rig, base):
    """Il lavorante gira la salsa nel dolio con una pertica: quattro giri,
    poi si ferma, si raddrizza e guarda chi arriva. Scritto a mano [regia];
    la pertica è una forma comune [ipotesi]."""
    durata, giro = 10.4, 1.85
    def in_posa(k):
        sec = k * durata; a = 2 * math.pi * min(sec / giro, 4.0); m = smooth(0, 0.6, sec) * (1 - smooth(6.8, 7.4, sec))
        pausa = smooth(7.3, 8.1, sec) * (1 - smooth(9.5, 10.4, sec))
        fondo = DOLIO + Vector((0.23 * m * math.cos(a), -0.06 + 0.15 * m * math.sin(a), 0.36))
        d = (PERNO - fondo).normalized(); x, y = -d.x, d.y + 0.5
        busto(rig, k, 13 - 8 * pausa + 7 * m * math.sin(a) * -0.6, (17 - 19 * pausa, 34 * pausa + 3 * m * math.cos(a)), 6 * x * m * 4)
        g, g2 = PERNO + d * 0.20, PERNO + d * 0.53                  # la destra sotto, la sinistra sopra
        av = Vector((0.45, -0.85, -0.15)); av = (av - d * av.dot(d)).normalized(); pal = d.cross(av).normalized()
        braccio(rig, 'r', -1, g - av * 0.085 - pal * 0.028, (-0.8, 0.45, -0.5)); orienta_mano(rig, 'r', av, -1, d); chiudi(rig, 'r', -1, 64, 28)
        a2 = Vector((-0.50, -0.80, 0.10)); a2 = (a2 - d * a2.dot(d)).normalized(); p2 = a2.cross(d).normalized()
        braccio(rig, 'l', 1, g2 - a2 * 0.085 - p2 * 0.028, (0.85, 0.35, -0.5)); orienta_mano(rig, 'l', a2, 1, d); chiudi(rig, 'l', 1, 64, 28)
        return g, d
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); g, d = in_posa(0)
    z = d; x = Vector((1, 0, 0)); x = (x - z * x.dot(z)).normalized(); y = z.cross(x)
    pertica = vaso('pertica', [(0, -.92), (.030, -.92), (.030, -.70), (.017, -.64), (.0155, .0), (.0165, .50), (0, .51)], (124, 92, 60), 10)
    impugna(rig, pertica, 'hand_r', Matrix.Translation(g) @ Matrix((x, y, z)).transposed().to_4x4())
    anima(rig, 'rimesta', durata, in_posa)


def dolio():
    """Solo per le foto di prova."""
    o = vaso('dolio', [(0, 0), (.24, 0), (.44, .22), (.55, .55), (.50, .82), (.36, .96), (.40, 1.0), (.34, 1.0), (.33, .93), (.46, .80)], (168, 104, 70), 40); o.location = DOLIO


def parla(rig, base):
    """Il discorso: il braccio destro si alza a palmo aperto, accompagna le
    parole, torna al petto; una pausa per guardare chi ascolta. Il sinistro
    regge la toga. Scritto a mano [regia]."""
    alto, largo, petto, giu = Vector((-0.40, -0.34, 1.62)), Vector((-0.56, -0.26, 1.34)), Vector((-0.10, -0.33, 1.22)), Vector((-0.34, -0.20, 0.98))
    def in_posa(k):
        s_ = k * 12.0
        p = tappe(s_, (0, giu), (0.4, giu), (1.4, alto), (3.0, alto), (3.9, largo), (5.0, largo), (5.8, petto), (7.0, petto), (7.8, alto), (8.8, alto), (10.0, giu), (12, giu))
        batte = math.sin(2 * math.pi * s_ / 1.5) * (1 if 1.4 < s_ < 8.8 else 0) * smooth(1.4, 1.9, s_) * (1 - smooth(8.3, 8.8, s_))
        gira_ = tappe(s_, (0, 0.0), (1.4, -14.0), (3.2, -10.0), (4.4, 20.0), (6.0, 14.0), (7.6, -4.0), (9.4, 0.0), (10.2, -20.0), (11.2, 12.0), (12, 0.0))
        busto(rig, k, 1.5 + 0.8 * batte, (6 - 2 * batte, gira_), gira_ * 0.25); posa_oratore(rig)
        p = p + Vector((0, -0.015, 0.03)) * batte; braccio(rig, 'r', -1, p, (-0.5, 0.55, -0.65))
        q = tappe(s_, (0, (0.0, -0.45, -1.0)), (0.4, (0.0, -0.45, -1.0)), (1.4, (-0.15, -0.65, 0.9)), (3.0, (-0.15, -0.65, 0.9)), (3.9, (-0.75, -0.7, 0.15)), (5.0, (-0.75, -0.7, 0.15)), (5.8, (0.75, -0.55, 0.35)), (7.0, (0.75, -0.55, 0.35)), (7.8, (-0.15, -0.65, 0.9)), (8.8, (-0.15, -0.65, 0.9)), (10.0, (0.0, -0.45, -1.0)), (12, (0.0, -0.45, -1.0)))
        orienta_mano(rig, 'r', tuple(q), -1, (0.8, 0.1, 0.5)); chiudi(rig, 'r', -1, 12 + 3 * batte, 6)
    anima(rig, 'parla', 12.0, in_posa)


# la fuga: 1,5 m/s; un ciclo di 4 s con 4 falcate dell'adulto e 6 del bambino,
# così la mano del bambino resta in quella dell'adulto. ACCANTO: dove sta il
# bambino, nel sistema dell'adulto (che cammina verso −y)
FUGA = dict(v=1.5, durata=4.0, padre=4, bambino=6); ACCANTO = Vector((0.47, 0.03, 0))
PRESA = lambda k: Vector((0.262, -0.055 + 0.020 * math.sin(2 * math.pi * 4 * k), 0.800 + 0.012 * math.cos(2 * math.pi * 8 * k)))


def falcata(rig, fase, periodo, v):
    """le due gambe: il piede a terra arretra a velocità v, poi si stacca di
    punta, passa avanti e tocca di tallone"""
    pb = rig.pose.bones; app = 0.60; L = v * periodo * app
    for l, d in (('l', 0.0), ('r', 0.5)):
        p = (fase + d) % 1; B = rig.data.bones['foot_' + l].head_local; punta = rig.data.bones['ball_' + l].head_local; leva = (B - punta).length
        if p < app:
            u = p / app; stacca = 34 * smooth(0.62, 1.0, u); posa_ = -16 * (1 - smooth(0.0, 0.16, u)); y = -L * 0.46 + L * u; g = stacca + posa_; su = 0
        else:
            u = (p - app) / (1 - app); m = u * u * (3 - 2 * u); y = L * 0.54 - L * m; g = 34 + (26 * math.sin(math.pi * min(1, u * 1.6)) if u < 0.62 else 0) - 50 * smooth(0.12, 0.95, u); su = 0.055 * math.sin(math.pi * u) * B.z / 0.08
        # il piede gira attorno alla punta (stacco) o al tallone (contatto)
        a = math.radians(max(0, g)); r = B - punta; R = Matrix.Rotation(a, 3, 'X')
        P = punta + R @ r + Vector((0, y, su)) if g >= 0 else B + Vector((0, y, su + 0.015 * -g / 16))
        P.x = B.x * 0.72
        A = pb['thigh_' + l].head.copy(); a1, b1 = pb['thigh_' + l].length, pb['calf_' + l].length; w = P - A; dd = min(w.length, (a1 + b1) * 0.998); q0 = w.normalized()
        x = (a1 * a1 + dd * dd - b1 * b1) / (2 * dd); hh = math.sqrt(max(0, a1 * a1 - x * x)); q = Vector((0.04 if l == 'l' else -0.04, -1, 0)); q = (q - q0 * q.dot(q0)).normalized()
        gira(rig, 'thigh_' + l, A + q0 * x + q * hh - A); gira(rig, 'calf_' + l, P - pb['calf_' + l].head)
        pb['foot_' + l].matrix = Matrix.Translation(pb['foot_' + l].head) @ Matrix.Rotation(math.radians(g), 4, 'X') @ rig.data.bones['foot_' + l].matrix_local.to_3x3().to_4x4(); bpy.context.view_layer.update()
        if p < app and g > 0: ruota(rig, 'ball_' + l, (-g, 'X'))


def cuscino(rig, base):
    """Un cuscino di lana sul capo, legato sotto il mento con una fascia:
    «cervicalia capitibus imposita linteis constringunt», Plinio, Ep. 6.16.16.
    Forma e misure sono [ipotesi]."""
    from mathutils.bvhtree import BVHTree
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); alb = BVHTree.FromObject(base, bpy.context.evaluated_depsgraph_get())
    ig = base.vertex_groups['head'].index; T = [v.co for v in base.data.vertices if any(g.group == ig and g.weight > 0.6 for g in v.groups)]
    zmax = max(v.z for v in T); al = [v for v in T if v.z > zmax - 0.09]; cy = (min(v.y for v in al) + max(v.y for v in al)) / 2; w = max(v.x for v in al)
    lx, ly, sp_ = w * 1.95, w * 1.75, 0.046; V, F, n, m = [], [], 44, 20
    def fondo(x, y): return zmax - 0.004 - 3.4 * x * x - 2.0 * (y - cy) ** 2      # si piega sul capo
    for j in range(m + 1):
        t = math.pi * j / m
        for i in range(n):
            a = 2 * math.pi * i / n; c, s_ = math.cos(a), math.sin(a); r = math.sin(t) ** 0.55 if 0 < j < m else 0
            x = lx * math.copysign(abs(c) ** 0.55, c) * r; y = cy + ly * math.copysign(abs(s_) ** 0.55, s_) * r
            legato = 1 - 0.55 * math.exp(-((y - cy) / 0.030) ** 2) * (1 if t < math.pi / 2 else 0.2)        # la fascia lo stringe nel mezzo
            grinza = 0.004 * math.sin(9 * a + 3 * r) * r
            V.append((x, y, fondo(x, y) + sp_ + math.cos(t) * sp_ * legato * (1 + 0.15 * math.sin(3 * a)) + grinza))
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)]
    me = bpy.data.meshes.new('cuscino'); me.from_pydata(V, [], F); ob = bpy.data.objects.new('cuscino', me); bpy.context.scene.collection.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    me.materials.append(materiale('cuscino', lin((206, 190, 158)), 0.95))
    # la fascia: da un lato del cuscino, davanti alle orecchie, sotto il mento e su dall'altro
    su = BVHTree.FromObject(ob, bpy.context.evaluated_depsgraph_get()); V2, n2 = [], 72; c0 = Vector((0, cy, zmax - 0.10)); it = {v.index for v in base.data.vertices if any(g.group == ig and g.weight > 0.6 for g in v.groups)}
    capo = BVHTree.FromPolygons([v.co for v in base.data.vertices], [tuple(q.vertices) for q in base.data.polygons if all(i in it for i in q.vertices)])
    punta = min((v for v in T if abs(v.x) < 0.01 and v.z < zmax - 0.15), key=lambda v: v.y + v.z)                                  # il mento
    avanti = c0.y - (punta.y + 0.034)
    for i in range(n2):
        a = 2 * math.pi * i / n2; d = Vector((math.sin(a), 0, math.cos(a))); giu = smooth(-0.1, 0.95, -d.z)
        for k in (-1, 1):
            o = c0 + Vector((0, -avanti * giu + k * 0.012, 0)); h1 = su.ray_cast(o + d * 0.5, -d, 0.5)[0] if d.z > -0.35 else None; h2 = capo.ray_cast(o + d * 0.24, -d, 0.24)[0]
            r_ = max([(h - o).dot(d) for h in (h1, h2) if h] or [0]); V2.append([o, d, r_ + 0.004 if r_ > 0.04 else None])
    for k in (0, 1):                                             # dove il raggio passa sotto la mascella senza toccarla: fra i due vicini
        for i in range(n2):
            if V2[2 * i + k][2] is None:
                a = next(j for j in range(1, n2) if V2[(2 * (i - j) + k) % (2 * n2)][2]); b = next(j for j in range(1, n2) if V2[(2 * (i + j) + k) % (2 * n2)][2])
                V2[2 * i + k].append((V2[(2 * (i - a) + k) % (2 * n2)][2] * b + V2[(2 * (i + b) + k) % (2 * n2)][2] * a) / (a + b))
    for e in V2:
        if e[2] is None: e[2] = e.pop()
    for _ in range(5):                                           # tesa: non entra nelle pieghe
        Q = [e[2] for e in V2]
        for i in range(len(V2)): V2[i][2] = max(Q[i], (Q[(i - 2) % len(Q)] + Q[(i + 2) % len(Q)]) / 2)
    F2 = [(2 * i, 2 * i + 1, 2 * ((i + 1) % n2) + 1, 2 * ((i + 1) % n2)) for i in range(n2)]
    me = bpy.data.meshes.new('fascia'); me.from_pydata([tuple(o + d * q) for o, d, q in V2], [], F2); fa = bpy.data.objects.new('fascia', me); bpy.context.scene.collection.objects.link(fa)
    for q in me.polygons: q.use_smooth = True
    me.materials.append(materiale('fascia', lin((170, 146, 112)), 0.95)); me.materials[0].use_backface_culling = False
    for o in (ob, fa): impugna(rig, o, 'head', Matrix())
    return zmax, cy, w, lx


def fugge(rig, base, chi):
    """L'adulto e il bambino camminano svelti, per mano, il cuscino legato sul
    capo; ogni tanto si guardano. Scritto a mano [regia]."""
    zmax, cy, w, lx = cuscino(rig, base); grande = chi == 'padre'; n = FUGA[chi]; T = FUGA['durata'] / n; H = zmax / 1.7
    lato = 1 if grande else -1; l, o = ('l', 'r') if grande else ('r', 'l')      # la mano data, e l'altra
    def in_posa(k):
        fase = (k * n + (0 if grande else 0.25)) % 1; t = 2 * math.pi * fase; pb = rig.pose.bones
        occhi = tappe(k, (0, 0.0), (0.45, 0.0), (0.58, 1.0), (0.78, 1.0), (0.92, 0.0), (1, 0.0)) if grande else tappe(k, (0, 0.0), (0.10, 0.0), (0.22, 1.0), (0.40, 1.0), (0.52, 0.0), (1, 0.0))
        # il bacino: più basso quando i due piedi sono a terra, pende e gira col passo
        pb['pelvis'].matrix = Matrix.Translation((0.016 * H * math.cos(t - 1.9), 0, (-0.040 - 0.018 * math.cos(2 * t - 0.5)) * H)) @ pb['pelvis'].matrix; bpy.context.view_layer.update()
        ruota(rig, 'pelvis', (4, 'X'), (6 * math.cos(t), 'Z'), (2.5 * math.sin(t), 'Y'))
        ruota(rig, 'spine_01', (3.5, 'X'), (-3 * math.cos(t), 'Z')); ruota(rig, 'spine_02', (3, 'X'), (-4 * math.cos(t), 'Z'), (-1.5 * math.sin(t), 'Y')); ruota(rig, 'spine_03', (3, 'X'), (-3 * math.cos(t), 'Z'))
        giu, gira_ = (7 + 9 * occhi, 24 * occhi) if grande else (3 - 15 * occhi, -26 * occhi)
        ruota(rig, 'neck_01', (giu * 0.4 - 4, 'X'), (gira_ * 0.4, 'Z')); ruota(rig, 'head', (giu * 0.6 - 3 + 1.0 * math.cos(2 * t), 'X'), (gira_ * 0.6 + 2 * math.cos(t), 'Z'))
        falcata(rig, fase, T, FUGA['v'])
        # la presa: l'adulto da sopra, il bambino con la mano in su
        g = PRESA(k) - (Vector() if grande else ACCANTO)
        # palmo contro palmo: quello dell'adulto guarda indietro, quello del bambino avanti
        if grande:
            m = Vector((0.20, -0.12, -0.96)).normalized(); braccio(rig, l, lato, g - m * 0.085 + Vector((0, -0.017, 0)), (0.35, 0.9, 0.1)); orienta_mano(rig, l, m, lato, (-1, -0.15, 0)); chiudi(rig, l, lato, 46, 24)
        else:
            m = Vector((-0.40, -0.10, 0.90)).normalized(); braccio(rig, l, lato, g - m * 0.062 + Vector((0, 0.017, 0)), (-0.35, 0.75, -0.6)); orienta_mano(rig, l, m, lato, (1, -0.15, 0.3)); chiudi(rig, l, lato, 50, 26)
        if grande:                                               # la destra tiene fermo il cuscino
            C = pb['head'].matrix @ rig.data.bones['head'].matrix_local.inverted(); q = C @ Vector((-lx * 0.86, cy - 0.055, zmax - 3.4 * (lx * 0.86) ** 2 + 0.004)); m = (C.to_3x3() @ Vector((0.10, -0.10, 1))).normalized()
            braccio(rig, o, -lato, q - m * 0.105 + C.to_3x3() @ Vector((-0.034, 0, 0)), (-0.75, -0.35, -0.6)); orienta_mano(rig, o, m, -lato, C.to_3x3() @ Vector((0.2, 1, 0))); chiudi(rig, o, -lato, 22, 8)
        else:                                                    # il braccio libero va col passo, piegato
            s_ = math.cos(t); S = pb['upperarm_' + o].head; braccio(rig, o, -lato, S + Vector((0.030, -0.10 - 0.085 * s_, -0.215 + 0.035 * abs(s_))), (0.35, 0.9, -0.25)); orienta_mano(rig, o, (-0.12, -0.9, -0.25), -lato, (-0.2, -0.3, 1)); chiudi(rig, o, -lato, 38, 18)
    anima(rig, 'fugge', FUGA['durata'], in_posa)


def impasta(rig, base, piano=0.86, fps=24, durata=9.6, spinta=1.75, spinte=4):
    """Il gesto: il peso va avanti sulle mani, si piega la pasta, si torna;
    dopo quattro spinte si raddrizza e guarda verso la porta.
    È un movimento scritto a mano, non ripreso da un corpo vero [regia]."""
    sc = bpy.context.scene; sc.render.fps = fps; n = round(fps * durata); sc.frame_start, sc.frame_end = 0, n
    rig.animation_data_clear(); vis = []
    for o in rig.children:
        for m in o.modifiers: vis.append(m); m.show_viewport = False
    pb = rig.pose.bones; dita = [b for b in pb if b.name.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb')]
    fianco = pb['pelvis'].bone.head_local.copy()
    for f in range(0, n + 1, 2):
        sec = (f % n) / fps; fine = spinta * spinte; t = 2 * math.pi * sec / spinta if sec < fine else 0.0
        pausa = smooth(fine, fine + 0.8, sec) * (1 - smooth(durata - 0.8, durata, sec)); sp_ = 0.5 - 0.5 * math.cos(t)          # 0 indietro, 1 tutto il peso avanti
        for b in pb: b.matrix_basis = Matrix()
        bpy.context.view_layer.update()
        pb['pelvis'].matrix = Matrix.Translation((0.006 * math.sin(t), -0.035 * sp_, -0.012 * sp_)) @ pb['pelvis'].matrix; bpy.context.view_layer.update()
        for o, k in (('spine_01', 7), ('spine_02', 8), ('spine_03', 7)):
            h = pb[o].head.copy(); R = Matrix.Rotation(math.radians(k + 4.5 * sp_ - 3.2 * pausa), 4, 'X') @ Matrix.Rotation(math.radians(1.1 * math.sin(t)), 4, 'Z')
            pb[o].matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ pb[o].matrix; bpy.context.view_layer.update()
        h = pb['head'].head.copy(); R = Matrix.Rotation(math.radians(-24 * pausa), 4, 'Z') @ Matrix.Rotation(math.radians(5 - 4 * sp_ - 13 * pausa), 4, 'X')
        pb['head'].matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ pb['head'].matrix; bpy.context.view_layer.update()
        piedi(rig)
        for l, s in (('l', 1), ('r', -1)):
            fase = 0.5 - 0.5 * math.cos(t - (0 if s > 0 else 0.35))
            polso = (s * (0.115 - 0.02 * fase), -0.30 - 0.15 * fase, piano + 0.125 - 0.035 * fase + 0.03 * max(0, -math.sin(t)))
            braccio(rig, l, s, polso, (s * 0.8, 0.5, -0.5))
            orienta_mano(rig, l, (-s * 0.22, -1, -0.30 - 0.18 * (1 - fase)), s)
            for b in [b for b in dita if b.name.endswith('_' + l)]:
                pol = b.name.startswith('thumb'); c = (6 if pol else 13) + (4 if pol else 11) * (1 - fase)
                asse = (pb['index_01_' + l].head - pb['pinky_01_' + l].head).normalized() * s
                hd = b.head.copy(); b.matrix = Matrix.Translation(hd) @ Matrix.Rotation(math.radians(c), 4, asse) @ Matrix.Translation(-hd) @ b.matrix; bpy.context.view_layer.update()
        for b in pb:
            b.rotation_mode = 'QUATERNION'; b.keyframe_insert('rotation_quaternion', frame=f)
            if b.name == 'pelvis': b.keyframe_insert('location', frame=f)
    rig.animation_data.action.name = 'impasta'
    for m in vis: m.show_viewport = True
    dico('gesto', n, 'fotogrammi')


def banco(piano=0.86, con_pasta=True):
    """solo per le foto: il piano e la pasta"""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.62, piano - 0.03)); o = bpy.context.object; o.scale = (1.5, 0.62, 0.06)
    o.data.materials.append(materiale('legno', lin((120, 88, 58)), 0.7))
    if not con_pasta: return [o]
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, -0.50, piano + 0.024), segments=48, ring_count=24); p = bpy.context.object; p.scale = (0.19, 0.12, 0.036)
    d = p.modifiers.new('n', 'DISPLACE'); d.texture = bpy.data.textures.new('n', 'CLOUDS'); d.texture.noise_scale = 0.9; d.strength = 0.25
    for f in p.data.polygons: f.use_smooth = True
    p.data.materials.append(materiale('pasta', lin((232, 214, 176)), 0.6)); return [o, p]


# la testa di lei seduta vista dall'ancella, che sta mezzo metro dietro (y verso le spalle)
DISTACCO = Vector((0.04, 0.86, 0))                               # l'ancella, nel sistema della matrona


def specchio(rig, base):
    """Seduta, regge lo specchio e si guarda; a ogni colpo di pettine la testa
    cede appena. Scritto a mano [regia]; lo specchio è una forma comune [ipotesi]."""
    def in_posa(k):
        siedi(rig); s_ = k * 10.0; tira = sum(math.exp(-((s_ - c) / 0.45) ** 2) for c in (1.6, 4.6)); gira_ = tappe(s_, (0, 0.0), (6.4, 0.0), (7.2, 16.0), (8.6, 12.0), (9.6, 0.0), (10, 0.0))
        pb = rig.pose.bones; resp = 0.6 * math.sin(2 * math.pi * 3 * k)
        ruota(rig, 'spine_01', (1 + resp, 'X')); ruota(rig, 'spine_02', (1, 'X')); ruota(rig, 'neck_01', (2 - 2.0 * tira, 'X'), (gira_ * 0.4, 'Z')); ruota(rig, 'head', (4 - 2.5 * tira, 'X'), (gira_ * 0.6, 'Z'))
        g = Vector((0.13, -0.08, 0.885 + 0.006 * resp)) + Vector((0.05, 0.02, 0.0)) * gira_ / 16; su = Vector((-0.12, -0.30, 1)).normalized()
        mano = Vector((-0.55, -0.80, 0.15)).normalized(); palmo = su.cross(mano).normalized()
        braccio(rig, 'l', 1, g - mano * 0.085 + palmo * 0.028, (0.7, 0.3, -0.75)); orienta_mano(rig, 'l', mano, 1, su); chiudi(rig, 'l', 1, 60, 26)
        braccio(rig, 'r', -1, (-0.095, 0.070, 0.642), (-0.7, 0.5, -0.4)); orienta_mano(rig, 'r', (0.42, -1, -0.10), -1); chiudi(rig, 'r', -1, 10, 5)
        return g, su
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); g, su = in_posa(0)
    manico = vaso('manico', [(0, -.055), (.009, -.052), (.007, -.02), (.008, .03), (.006, .062), (0, .064)], (176, 170, 156), 12)
    disco = vaso('disco', [(0, -.004), (.074, -.004), (.080, 0), (.074, .004), (.070, .002), (0, .002)], (206, 202, 190), 36); disco.data.transform(Matrix.Translation((0, 0, .138)) @ Matrix.Rotation(math.radians(90), 4, 'X'))
    for q in disco.data.polygons: q.use_smooth = min(math.hypot(disco.data.vertices[i].co.x, disco.data.vertices[i].co.z - .138) for i in q.vertices) > 0.01
    y = Vector((-0.15, 0.9, 0.3)); y = (y - su * y.dot(su)).normalized(); x = y.cross(su); posto = Matrix.Translation(g) @ Matrix((x, y, su)).transposed().to_4x4()
    for o in (manico, disco):
        q = o.data.materials[0].node_tree.nodes['Principled BSDF']; q.inputs['Metallic'].default_value = 0.25; q.inputs['Roughness'].default_value = 0.28;      # nel sito non c'è un ambiente da riflettere: metallo pieno vorrebbe dire nero
        impugna(rig, o, 'hand_l', posto)
    anima(rig, 'specchio', 10.0, in_posa)


def pettina(rig, base):
    """L'ancella passa il pettine nei capelli due volte, dall'alto in basso, li
    sostiene con la sinistra, poi si sporge a controllare. Dura quanto il gesto
    di chi è seduta. Scritto a mano [regia]; il pettine è una forma comune [ipotesi]."""
    A = Vector((-0.01, 0.525, 1.215)) - DISTACCO; B = Vector((-0.01, 0.510, 0.90)) - DISTACCO; via = Vector((-0.10, 0.12, 0.06))
    def in_posa(k):
        s_ = k * 10.0; p = tappe(s_, (0, A + via), (0.5, A + via), (0.9, A), (2.6, B), (3.1, B + via), (3.6, A + via), (3.9, A), (5.6, B), (6.2, B + via), (7.0, A + via * 1.6), (9.2, A + via * 1.6), (10, A + via))
        controlla = tappe(s_, (0, 0.0), (6.2, 0.0), (7.2, 1.0), (8.6, 1.0), (9.6, 0.0), (10, 0.0)); basso = (A.z - p.z) / 0.33
        busto(rig, k, 9 + 5 * max(0, basso), (26 + 5 * basso - 6 * controlla, 14 * controlla), 6 * controlla)
        mano = Vector((0.30, -0.95, -0.10)).normalized(); su = Vector((0.92, 0.28, 0.25)).normalized()
        braccio(rig, 'r', -1, p - mano * 0.125 + Vector((-0.055, 0, 0.012)), (-0.8, 0.2, -0.55)); orienta_mano(rig, 'r', mano, -1, su); chiudi(rig, 'r', -1, 44, 26)
        q = tappe(s_, (0, B), (0.6, B + Vector((0, 0, 0.16))), (2.6, B + Vector((0, 0, 0.02))), (3.8, B + Vector((0, 0, 0.16))), (5.6, B + Vector((0, 0, 0.02))), (7.2, B + Vector((0.10, 0.04, 0.30))), (9.0, B + Vector((0.10, 0.04, 0.30))), (10, B)); m2 = Vector((-0.75, -0.65, 0.10)).normalized()
        braccio(rig, 'l', 1, q - m2 * 0.10 + Vector((0.03, 0.01, 0)), (0.8, 0.2, -0.55)); orienta_mano(rig, 'l', m2, 1, (0.1, -0.2, 1)); chiudi(rig, 'l', 1, 26, 14)
        return p
    for b in rig.pose.bones: b.matrix_basis = Matrix()
    bpy.context.view_layer.update(); in_posa(0.09); p = A                                     # a k=0,09 il pettine è nei capelli
    V, F = [], []
    def scatola(x0, x1, y0, y1, z0, z1):
        n = len(V); V.extend([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]); F.extend([tuple(n + i for i in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))])
    scatola(-.045, .045, .012, .034, -.0025, .0025)              # il dorso, poi i denti verso i capelli
    for i in range(19): scatola(-.044 + i * .0049, -.0412 + i * .0049, -.020, .012, -.0014, .0014)
    me = bpy.data.meshes.new('pettine'); me.from_pydata(V, [], F); o = bpy.data.objects.new('pettine', me); bpy.context.scene.collection.objects.link(o); me.materials.append(materiale('osso', lin((222, 208, 176)), 0.5))
    impugna(rig, o, 'hand_r', Matrix.Translation(p))
    anima(rig, 'pettina', 10.0, in_posa)


def esporta(rig, file, passo=1):
    for im in bpy.data.images:
        if not im.size[0]: continue
        k = im.name.lower(); lato = 1024 if any(x in k for x in ('corpo', 'veste', 'toga', 'caucasian', 'diffuse')) and 'brow' not in k and 'short' not in k else 512 if 'short' in k or 'hair' in k else 256
        if max(im.size) > lato: im.scale(lato, lato)
    attivo(*rig.children, rig)
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_animations=True, export_skins=True, export_yup=True, export_morph_normal=False, export_morph_animation=False,
                              export_image_format='WEBP', export_image_quality=82, export_animation_mode='ACTIONS', export_frame_step=passo, export_optimize_animation_size=True)
    tri = sum(len(p.vertices) - 2 for o in rig.children if o.type == 'MESH' for p in o.data.polygons)
    dico('GLB', round(os.path.getsize(file) / 1024), 'kB', tri, 'triangoli', len(rig.data.bones), 'ossa')


if __name__ == '__main__':
    arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    sp = CHI[arg[0]]
    for a in arg:                                                # prove: --capelli=short04 --eta=0.7
        if a.startswith('--') and '=' in a:
            k, v = a[2:].split('=')
            if k == 'eta': sp['macro']['age'] = float(v)
            else: sp[k] = v
    usc = arg[arg.index('--uscita') + 1] if '--uscita' in arg else '.'
    blend = os.path.abspath(os.path.join(usc, arg[0] + '.blend'))
    if '--toga' in arg:                                          # 1b. la toga, sopra la tunica già caduta
        bpy.ops.wm.open_mainfile(filepath=blend); O = bpy.data.objects; rig = next(o for o in O if o.type == 'ARMATURE')
        rig.animation_data_clear(); 
        if 'cintura' in O: O.remove(O['cintura'])
        t = toga(sp, O['corpo'], rig, O['veste'])
        bpy.ops.wm.save_as_mainfile(filepath=blend.replace('.blend', '-toga.blend'))
        for i, (x, y) in enumerate(((-0.6, -3.2), (2.6, -1.9), (-2.4, 2.2), (-3.0, -1.0))): foto(os.path.join(usc, f'toga{i}.png'), (x, y, 1.45), (0, 0, 0.88), 420, 700, 10, 60)
        sys.exit()
    if '--finitura' not in arg:                                  # 1. corpo e veste simulata (circa un minuto)
        base, rig, acc = corpo(sp)
        if '--volto' in arg:
            foto(os.path.join(usc, 'v-' + arg[arg.index('--volto') + 1] + '.png'), (0.25, -1.0, 1.60), (0, -0.03, 1.54), 420, 480, 16, 85); sys.exit()
        veste, mis = tunica(sp, base, rig); cintura(rig, base, mis)
        bpy.ops.wm.save_as_mainfile(filepath=blend)
    else:                                                        # 2. alleggerimento, gesto, esportazione, foto
        bpy.ops.wm.open_mainfile(filepath=blend.replace('.blend', '-toga.blend') if sp.get('toga') else blend)
        O = bpy.data.objects; rig = next(o for o in O if o.type == 'ARMATURE'); base, veste = O['corpo'], O['veste']
        rig.animation_data_clear()
        for az in list(bpy.data.actions): bpy.data.actions.remove(az)   # le chiavi della simulazione
        for b in rig.pose.bones: b.matrix_basis = Matrix()
        bpy.context.view_layer.update()
        ciocche(sp, base, rig)
        if '--testa' in arg:
            for i, (x, y) in enumerate(((0.45, -1.2), (1.2, 0.3))): foto(os.path.join(usc, f'testa{i}.png'), (x, y, 1.72), (0, -0.02, 1.55), 480, 560, 16, 95)
            sys.exit()
        manto = O.get('toga')
        if manto:                                                # la manica sinistra della tunica sta tutta sotto: bucherebbe la toga
            ix = {g.index for g in veste.vertex_groups if g.name in ('upperarm_l', 'lowerarm_l')}; bm = bmesh.new(); bm.from_mesh(veste.data); d = bm.verts.layers.deform.active
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if sum(w for i, w in v[d].items() if i in ix) > 0.62], context='VERTS')
            for _ in range(12):                                  # il taglio segue i triangoli: si liscia l'orlo
                n_ = [(v, [e.other_vert(v).co for e in v.link_edges if e.is_boundary]) for v in bm.verts if v.is_boundary and v.co.x > 0.12 and v.co.z > 0.9]
                for v, q in [(v, sum(q, Vector()) / len(q)) for v, q in n_ if len(q) == 2]: v.co = v.co.lerp(q, 0.5)
            bm.to_mesh(veste.data); bm.free()
        togli_coperto(base, [veste], 4 if manto else 2)          # la pelle si toglie solo dove resta la tunica
        if manto: togli_coperto(veste, [manto], 14)
        alleggerisci(sp, veste, 3500 if manto else 7000, 512 if manto else 1024)
        if manto: alleggerisci(sp, manto, 13000)
        collega_normali(base.data.materials[0], cuoci(base, 'NORMAL', 1024))
        if manto: calcei(rig, base)
        elif not sp.get('scalzo'): sandali(rig, base)
        g = sp['gesto']; {'impasta': impasta, 'versa': versa, 'attende': attende, 'pesta': pesta, 'rimesta': rimesta, 'feltra': feltra, 'martella': martella, 'parla': parla, 'specchio': specchio, 'pettina': pettina, 'fugge': lambda r, b: fugge(r, b, arg[0])}[g](rig, base)
        esporta(rig, os.path.join(usc, arg[0] + '.glb'), 1 if g in ('martella', 'fugge') else 2)
        sc = bpy.context.scene; n = sc.frame_end
        if g == 'specchio': sgabello()
        elif g == 'rimesta': dolio()
        elif g == 'feltra': banco(0.86, False); bpy.ops.mesh.primitive_cylinder_add(radius=0.052, depth=0.62, location=(0, -0.50, 0.918), rotation=(0, math.pi / 2, 0))
        elif g not in ('pesta', 'martella', 'parla', 'pettina', 'fugge'): banco(0.86 if g == 'impasta' else 0.95, g == 'impasta')
        sc.frame_set({'impasta': 21, 'versa': int(n * 0.33), 'parla': 50}.get(g, int(n * 0.5))); foto(os.path.join(usc, 'gesto.png'), (1.75, -2.75, 1.75), (0, -0.22, 0.98), 640, 760, 24, 62)
        foto(os.path.join(usc, 'mani.png'), (0.75, -1.45, 1.42), (0, -0.42, 0.95), 640, 480, 24, 62)
        sc.frame_set(3); giu_ = -0.33 if sp.get('siede') else 0; foto(os.path.join(usc, 'volto.png'), (0.42, -1.25 - giu_, 1.58 + giu_), (0, -0.16 - giu_, 1.45 + giu_), 560, 640, 24, 75)
