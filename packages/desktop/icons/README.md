# Desk icons

Each channel uses the folded Logic mark from [the app favicon](../../app/public/favicon.svg).
Export the SVG at each PNG's original square size. The Windows ICO contains the 16, 32, 48 and 64 px
favicon images plus a 256 px PNG. The macOS Icon Composer layer uses a 1024 px PNG.

For the macOS ICNS, center the mark in an 816 px square on a transparent 1024 px canvas.
Downsample with premultiplied alpha for smaller sizes to prevent a halo on dark backgrounds.
Use the 256 px ICNS image as `dock.png` so the development and packaged Dock icons have the same inset.
