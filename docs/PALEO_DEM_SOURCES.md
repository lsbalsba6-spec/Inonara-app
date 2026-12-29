# Geological map provenance

- Primary data: Scotese, C. R. & Wright, N. M. (2018). *PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the Phanerozoic*. Zenodo, https://doi.org/10.5281/zenodo.5460860 — CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
- Encoded derivative data: https://github.com/tobiowo/wandering-earth/blob/main/data/paleo.js ; the repository explicitly retains the source Creative Commons license for this dataset. Source conversion: https://github.com/tobiowo/wandering-earth/blob/main/scripts/build_paleo.py .
- Inonara selected 61 frames (0–300 Ma at intervals of 5 Ma) and developed its own raster renderer with an Equal Earth projection, color palette and a visual crossfade between frames. The original source is a model of terrain and bathymetry, not direct observations. The six stored classes have boundaries of -200, 0, 600, 1800 and 3200 metres. Its 1-degree resolution cannot model small-scale coastlines; interpolated frames are visual transitions, not independently calculated scientific reconstructions. The model frame at 0 Ma is not an Ice Age reconstruction.
- No third-party interface code was incorporated. No remote call to GPlates is needed.
