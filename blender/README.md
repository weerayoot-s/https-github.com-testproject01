# Haunted room – Shot 1 (v2)

Simple grey-shape blockout, 12 s at 24 fps (frames 1–288), camera `CAM_Shot1`.

- `build_shot1.py` builds the room, the kids (Girl = orange capsule with lantern, Brother = teal capsule),
  door, hidden ghost, blue moonlight, orange lantern light and the orbit camera, then saves `shot1.blend`.
- `render_shot1.py` renders `shot1_orbit_v2.mp4` with EEVEE at 1920x1080.

Both need Blender 5.2 as the `bpy` Python module (`pip install bpy==5.2.5`).

| Frames  | Action |
|---------|--------|
| 1–96    | Door open; kids walk in from the doorway, stop in front of the table (door side), face the window. Brother half a step behind on her left. |
| 96–150  | Girl raises the lantern; Brother moves closer behind her. |
| ~160    | Both do a small scared jump. |
| ~230    | Door slams shut by itself (camera is passing the door corner; door is in frame). |
| 230–288 | Kids stay still, close together. |

Camera: starts in the window corner at 1.5 m looking at the door and table, then makes a steady half circle
past the window and the right-hand wall, ending near the door corner, always aimed at the kids.
The ghost (`GHOST`) sits in the corner by the cabinet and is hidden from the render.

# Shot 2 (scene `Shot2` in the same file)

18 s at 24 fps (frames 1–432), one continuous take, camera `CAM_Shot2`. Built by `build_shot2.py`
(run after `build_shot1.py`). Shot 1 (scene `HauntedRoom`) is not changed: Shot 2 shares the static room,
moonlight and hidden ghost, and has its own copies of the kids, lantern and door (suffix `_S2`).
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

# Shot 3 (scene `Shot3` in the same file)

15 s at 24 fps (frames 1–360). Built by `build_shot3.py` (run after the Shot 1 and Shot 2 scripts).
Shots 1 and 2 are not changed; Shot 3 has its own kids, lantern, door and a visible ghost (suffix `_S3`).
Cameras switch with timeline markers: `CAM_Shot3A` from frame 1, `CAM_Shot3B` from frame 169.
Not rendered yet.

| Frames  | Action | Camera |
|---------|--------|--------|
| 1–168   | Kids stand frozen between table and door, facing the window; Girl in front with the lantern raised, Brother behind on her left holding her shoulder. The door slowly swings open behind them. | `CAM_Shot3A` at the window, 1.3 m, looking at their fronts and the door; holds, then a slow push-in. |
| 169–230 | The ghost (pale white capsule) slowly rises up in the window. The lantern dims to a weak flicker. | `CAM_Shot3B` over their shoulders, looking at the window. |
| 230–310 | The Girl grabs the Brother's hand; they turn and run for the open door. | Swings round them and follows right behind at waist height, fast, handheld. |
| 310–320 | They run out through the door and on down the dark hallway as the lantern fades (hidden from 336, once off screen). | Stops in the doorway. |
| 320–360 | The room is empty. | Turns slowly back to face the room, then a slow push-in on the ghost in the window. |
