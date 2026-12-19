import bpy, sys, math
src, out = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.stl_import(filepath=src)
o = bpy.context.selected_objects[0]
o.scale = (0.01, 0.01, 0.01)
s = bpy.context.scene
s.render.engine = "BLENDER_WORKBENCH"
s.display.shading.light = "STUDIO"; s.display.shading.color_type = "SINGLE"
s.display.shading.single_color = (0.9, 0.85, 0.1); s.display.shading.show_cavity = True
s.render.resolution_x, s.render.resolution_y = 1200, 800
w = bpy.data.worlds.new("W"); w.color = (0.08, 0.08, 0.09); s.world = w
c = bpy.data.objects.new("K", bpy.data.cameras.new("K")); bpy.context.collection.objects.link(c); s.camera = c
c.location = (0.35, -1.25, 0.95); c.data.lens = 70
from mathutils import Vector
c.rotation_euler = (Vector((0, 0, 0)) - c.location).to_track_quat("-Z", "Y").to_euler()
s.render.filepath = out
bpy.ops.render.render(write_still=True)
