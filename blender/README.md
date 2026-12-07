# Haunted room – Shots 1–3

Simple grey-shape blockout in one file, `shot1.blend`, with one scene per shot: `Shot1`, `Shot2`, `Shot3`.
Everything needs Blender 5.2 as the `bpy` Python module (`pip install bpy==5.2.5`).

Build (each script adds its shot; run in this order, the first one starts the file from scratch):

    python build_shot1.py && python build_shot2.py && python build_shot3.py

Render one shot (always names the scene, since the file opens on whichever shot was saved last):

    python render_shot.py Shot1 shot1_orbit_v2.mp4          # final, 1920x1080
    python render_shot.py Shot3 shot3_preview.mp4 40 4     # quick 768x432 preview

## Shared across all shots

- **Set:** room, table, chair, cabinet, shelf, box, window, the hallway floor beyond the door, the blue
  moonlight (sun + window spot) and the world are the same objects in every scene.
- **Kids:** Girl = orange capsule, 1.3 m, two arms, a hand, and the lantern (150 W orange light);
  Brother = teal capsule, 1.15 m, one arm and hand. Same meshes and materials in every shot; Shots 2 and 3
  use animated copies (suffix `_S2`, `_S3`).
- **Ghost:** one design, a pale white capsule (1.5 m) with two black eyes. Hidden in the corner by the
  cabinet in Shots 1 and 2; seen rising in the window in Shot 3.
- **Cameras:** 22 mm lens, each with the same soft moonlight-coloured fill light (30 W) that travels with
  it. Handheld shake (same amount) only while the kids run, in Shots 2 and 3.
- **Render:** EEVEE, 1920x1080, 24 fps, 16 samples, AgX.

## Shot 1 (scene `Shot1`)

12 s at 24 fps (frames 1–288), camera `CAM_Shot1`. Final render: `shot1_orbit_v2.mp4`
(rendered before the fixes listed in the git history; re-render with `render_shot.py`).

| Frames  | Action |
|---------|--------|
| 1–96    | Door open; kids walk in from the doorway, stop in front of the table (door side), face the window. Brother half a step behind on her left. |
| 96–150  | Girl raises the lantern; Brother moves closer behind her. |
| ~160    | Both do a small scared jump. |
| ~230    | Door slams shut by itself (camera is passing the door corner; door is in frame). |
| 230–288 | Kids stay still, close together. |

Camera: starts in the window corner at 1.5 m looking at the door and table, then makes a steady half circle
past the window and the right-hand wall, ending near the door corner, always aimed at the kids.
The ghost (`GHOST`) lurks in the corner by the cabinet, hidden from the render.

## Shot 2 (scene `Shot2`)

18 s at 24 fps (frames 1–432), one continuous take, camera `CAM_Shot2`. Built by `build_shot2.py`
(run after `build_shot1.py`).
Not rendered yet.

| Frames  | Girl | Camera |
|---------|------|--------|
| 1–72    | Runs from the table to the door. | Right behind her at waist height (1 m), handheld shake. |
| 72–130  | Pulls hard on the handle (door rattles, stays shut). | Dips lower and closer on her hand at the handle, settles. |
| 130–230 | Runs around the right side of the table (as seen from the door) to the window. | Swings with her, behind, handheld. |
| 230–300 | Pushes hard on the window; lantern flickers. | Settles, looking past her at the window. |
| 300–400 | Turns and runs back to her brother. | Turns and leads her back, ahead of her. |
| 400–432 | Stops next to him, close together. | Settles on a two-shot of both kids. |

The Brother stays crouched at the door-side edge of the table the whole shot and turns to watch her.

## Shot 3 (scene `Shot3`)

15 s at 24 fps (frames 1–360). Built by `build_shot3.py` (run after the Shot 1 and Shot 2 scripts).
Cameras switch with timeline markers: `CAM_Shot3A` from frame 1, `CAM_Shot3B` from frame 169.
Not rendered yet.

| Frames  | Action | Camera |
|---------|--------|--------|
| 1–168   | Kids stand frozen between table and door, facing the window; Girl in front with the lantern raised, Brother behind on her left holding her shoulder. The door slowly swings open behind them. | `CAM_Shot3A` at the window, 1.3 m, looking at their fronts and the door; holds, then a slow push-in. |
| 169–230 | The ghost (pale white capsule) slowly rises up in the window. The lantern dims to a weak flicker. | `CAM_Shot3B` over their shoulders, looking at the window. |
| 230–310 | The Girl grabs the Brother's hand; they turn and run for the open door. | Swings round them and follows right behind at waist height, fast, handheld. |
| 310–320 | They run out through the door and on down the dark hallway as the lantern fades (hidden from 336, once off screen). | Stops in the doorway. |
| 320–360 | The room is empty. | Turns slowly back to face the room, then a slow push-in on the ghost in the window. |
