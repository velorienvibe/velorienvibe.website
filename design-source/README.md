# Optional hero design source

This directory preserves the original V1.4 reconstruction and renderer for future design changes. It is not used by the website and no build or Python installation is needed to deploy the site.

The model is a pair of smooth closed 3-D edge curves traced from the V1.1 artwork. Its reverse-side depth is reconstructed, rather than supplied by an existing 3-D source. The original photograph provides projected front-view highlights; the rest of the turn uses shaded metal surfaces.

The offline renderer uses Linux EGL / OpenGL ES, Python 3, NumPy, SciPy and Pillow. It was run at 720px with 2× supersampling, 456 poses (a full turn, 24fps for 19 seconds). The source assets are the local original artwork and the paired edge points.

Example regeneration in a suitable environment:
```bash
VV_SIZE=720 VV_SS=2 python design-source/render-ribbon.py 456 /tmp/ribbon-frames
```
Crop each square frame to 720 × 480 starting at y=120. Preserve alpha in any export. The production WebM and animated WebP files are already included in the website.
