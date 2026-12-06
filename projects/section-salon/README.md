# Section Salon

Sweep a cutting plane through a solid. Tilt the plane inside the glass case and watch the slice change shape on the drafting sheet.

[Open the live workshop](https://rhazux.github.io/MyProjects/projects/section-salon/). To run offline, open `projects/section-salon/index.html` in the extracted repository.

The left case shows the solid, its edges and the cutting plane. The right view uses coordinates in the plane, so it displays the true section without perspective foreshortening. Pin a slice, change the solid or cutting plane, and compare the outlines. An out-of-range plane can miss a solid completely.

Each solid is represented by planar faces and unique edges. Edge-plane intersections are deduplicated, projected onto an orthonormal basis and sorted around their centroid before measuring area with the shoelace formula.

Select **Save plate PNG** to download the current exhibit. **Reset bench** restores the starting setup. Run `node --test projects/section-salon/core.test.cjs` from the repository root.

![A faceted glass polyhedron and its corresponding planar slice on drafting paper](docs/images/example.png)
