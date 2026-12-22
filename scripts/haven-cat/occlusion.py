"""Bake a high-resolution ground plane and 24 ambient occlusion slices."""

import sys
from pathlib import Path
from time import monotonic

import numpy as np
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
from PIL import Image
from scipy.ndimage import gaussian_filter


def sample(scene, width, height, elevation, samples, length, ground=False):
    # These bounds and the guard texels must match the shader in shadows.js.
    x = -28 + 64 * (np.arange(width) + 0.5) / width
    z = -24 + 76 * (np.arange(height) + 0.5) / height
    zz, xx = np.meshgrid(z, x, indexing="ij")
    points = np.stack([xx, np.full_like(xx, elevation), zz], -1)
    points = points.reshape(-1, 3).astype("f4")

    # Fibonacci directions on the sphere, cosine weighted on the ground.
    k = np.arange(samples) + 0.5
    if ground:
        r = np.sqrt(k / samples)
        y = np.sqrt(1 - r * r)
    else:
        y = k / samples * 2 - 1
        r = np.sqrt(1 - y * y)
    a = k * 2.399963 + elevation * 7.97
    directions = np.stack([r * np.cos(a), y, r * np.sin(a)], -1).astype("f4")
    total = np.zeros(len(points), "f4")
    for v in directions:
        rays = np.broadcast_to(v, points.shape).copy()
        d = scene.run(points, rays, query="DISTANCE")
        total += 1 / (1 + (d / length).clip(max=100) ** 2)
    return (total / samples).reshape(height, width)


def image(values, path):
    data = np.uint8(np.clip(values * 255 + 0.5, 0, 255))
    Image.fromarray(data).save(path, quality=92, optimize=True)


def bake(triangles, folder):
    start = monotonic()
    scene = rtcore_scene.EmbreeScene()
    # Retain the mesh until the last ray query has completed.
    mesh = TriangleMesh(scene, triangles)
    floor = sample(scene, 1536, 1824, 0.064, 96, 1.08, True)
    image(1 - 0.88 * gaussian_filter(floor, 0.83), folder / "groundao_d.jpg")
    print(f"Ground baked in {monotonic()-start:.1f}s", flush=True)
    slices = []
    for i in range(24):
        layer = sample(scene, 320, 380, 0.1 + 0.2 * i, 72, 1.16)
        slices.append(np.pad(1 - layer, 1, mode="edge"))
        print(f"Layer {i+1}/24 at {monotonic()-start:.1f}s", flush=True)
    atlas = np.block([slices[i:i+6] for i in range(0, 24, 6)])
    image(atlas, folder / "volumeao_d.jpg")
    del mesh


if __name__ == "__main__":
    bake(np.fromfile(sys.argv[1], dtype="f4").reshape(-1, 3, 3), Path(sys.argv[2]))
