# Knife Edge

A first-person downhill mountain bike game on an alpine ridge, steered by tilting your head at the front camera, or by touch or keyboard.

## Play

https://drl0z.github.io/Knife-edge/

That address works once GitHub Pages is on: Settings > Pages > Deploy from a branch > main > / (root) > Save. The camera needs an https address, so opening `index.html` straight from a folder will not work.

To run it on a computer: `python3 -m http.server 8000` in this folder, then open http://localhost:8000

## Controls

| Action | Head | Touch | Keys |
| --- | --- | --- | --- |
| Steer | Tilt | Drag | Left / Right |
| Tuck | Duck | Tuck button | Up |
| Brake | Sit tall | Brake button | Down |
| Hop | Pop up | Hop button | Space |

Camera pictures are processed on your device and are not uploaded.

## Libraries

three.js (MIT) and MediaPipe Tasks Vision with the BlazeFace model (Apache 2.0).
