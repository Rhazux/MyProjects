# Prism Rail

Open [the live project](https://rhazux.github.io/MyProjects/projects/prism-rail/) or open `projects/prism-rail/index.html` in a current browser from the extracted gallery.

Drag a triangular crystal or use the position sliders. Rotate it, change the beam angle or switch glass types. Send light pulse moves three wavelength markers through the traced paths and holds their arrival positions. Save ray diagram exports the current bench.

Each encounter uses the nearest positive ray–segment intersection and Snell's law. Total internal reflection keeps the ray inside that prism. The three illustrative refractive indices exaggerate dispersion for legibility. The bench allows up to eighteen encounters per ray.

Run `node --test projects/prism-rail/core.test.cjs` from the repository root.

![A three-colour ray crossing two triangular glass prisms](docs/images/example.png)
