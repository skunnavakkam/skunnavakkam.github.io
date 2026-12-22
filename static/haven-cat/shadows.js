// Baked occlusion from the static campus meshes. The ground has 24 samples
// per metre. The 6 x 4 atlas stores a stack of 20cm slices for walls and props.
import { THREE as T, scene, tex, canvasTex } from './engine.js';

export function shadeCampus() {
  const floorAO = tex('groundao_d', false),
    volumeAO = tex('volumeao_d', false);
  for (const t of [floorAO, volumeAO]) {
    // Both source maps are grayscale and the shader only samples red.
    t.format = T.RedFormat;
    t.flipY = false;
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  }
  volumeAO.anisotropy = 1;
  volumeAO.generateMipmaps = false;
  volumeAO.minFilter = T.LinearFilter;
  function bake(shader) {
    shader.uniforms.floorAO = { value: floorAO };
    shader.uniforms.volumeAO = { value: volumeAO };
    shader.vertexShader =
      'varying vec3 aoAt; varying vec3 aoOffset;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      aoAt = (vec4(mvPosition.xyz, 1.) * mat4(
        vec4(viewMatrix[0].xyz,0.),vec4(viewMatrix[1].xyz,0.),
        vec4(viewMatrix[2].xyz,0.),vec4(0.,0.,0.,1.))).xyz + cameraPosition;
      aoOffset = inverseTransformDirection(transformedNormal,viewMatrix) * .18;`,
      );
    shader.fragmentShader =
      `
      uniform sampler2D floorAO;
      uniform sampler2D volumeAO;
      varying vec3 aoAt;
      varying vec3 aoOffset;
      float sliceAO(vec2 uv, float layer) {
        vec2 tile = vec2(mod(layer,6.), floor(layer/6.));
        return texture2D(volumeAO,(tile*vec2(322.,382.)+1.+uv*vec2(320.,380.))/vec2(1932.,1528.)).r;
      }
      float bakedShadow() {
        vec3 p = aoAt + aoOffset;
        vec2 uv = (p.xz + vec2(28.,24.)) / vec2(64.,76.);
        if(min(uv.x,uv.y)<0. || max(uv.x,uv.y)>1. || p.y>=4.77) return 1.;
        if(aoAt.y<.075 && aoOffset.y>.16) {
          float occlusion = texture2D(floorAO, uv).r;
          return .14 + .86 * occlusion * occlusion;
        }
        float layer = clamp((p.y-.1)*5.,0.,22.99);
        float l = floor(layer);
        float access = mix(sliceAO(uv,l),sliceAO(uv,l+1.),fract(layer));
        float contact = 1.-.48*exp(-max(0.,aoAt.y)*5.4);
        float k = clamp(.24 + .85 * access - .15 * (1.-access), .28, 1.);
        return mix(contact*k*k,1.,smoothstep(3.9,4.77,p.y));
      }
    ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float kAO = bakedShadow();
      outgoingLight *= mix(vec3(.93,.945,1.),vec3(1.),kAO) * kAO;
      #include <opaque_fragment>`,
      );
  }
  // At rat height a single texel of grass can cover a dozen pixels.
  // Crossfade in a finer scale of the photograph at very close range.
  const closeSurfaces = new Set(
    ['turf', 'sandstone', 'carpet', 'wool', 'mulch', 'concrete'].map((name) => tex(name + '_d')),
  );
  function ground(shader) {
    bake(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      float nearDetail = 1. - smoothstep(.1, .915, length(vViewPosition));
      if(nearDetail > 0.001) {
        vec3 detail = texture2D(map, vMapUv * 5.83).rgb;
        vec3 second = diffuse * detail;
        diffuseColor.rgb = mix(diffuseColor.rgb, second, nearDetail * .672);
      }`,
    );
  }
  scene.traverse((o) => {
    if (
      o.isMesh &&
      o.material.isMeshStandardMaterial &&
      !o.material.transparent &&
      !o.material.alphaTest &&
      !o.isSkinnedMesh
    ) {
      const near = closeSurfaces.has(o.material.map);
      o.material.onBeforeCompile = near ? ground : bake;
      o.material.customProgramCacheKey = () => (near ? 'ground_occlusion' : 'campus_occlusion');
    }
  });
}

// The animated contact is independent of the sun. The four small shadows
// track the wrist and hock chains even on platforms and during takeoff.
export function contactShadow(parent = scene) {
  const texture = canvasTex(96, 96, (g) => {
    const ink = g.createRadialGradient(48, 48, 0, 48, 48, 47.5);
    for (const [r, a] of [
      [0, 1],
      [0.23, 0.89],
      [0.53, 0.38],
      [0.83, 0.052],
      [1, 0],
    ])
      ink.addColorStop(r, 'rgba(17,10,8,' + a + ')');
    g.fillStyle = ink;
    g.fillRect(0, 0, 96, 96);
  });
  const planes = [],
    v = new T.Vector3();
  const geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetUnits: -2,
      }),
    );
    parent.add(m);
    planes.push(m);
  }
  return function show(P, surface) {
    const body = P.bodies[P.form],
      pos = P.group.position;
    const lift = Math.max(0, pos.y - surface),
      y = surface + 0.0014;
    const shade = planes[0],
      k = body.height / 0.363,
      blur = 1 + Math.min(1, lift * 2);
    shade.position.set(pos.x, y, pos.z);
    shade.scale.set(0.43 * k * blur, 1, 0.846 * k * blur);
    const { a = 0, b = 0, pitch = 0, roll = 0 } = P.incline || {};
    shade.rotation.set(pitch, P.yaw, roll, 'YXZ');
    shade.material.opacity = 0.43 * Math.exp(-lift * 3.7);
    shade.visible = lift < 1.1;
    P.group.updateMatrixWorld(true);
    for (let i = 0; i < 4; i++) {
      const foot = planes[i + 1],
        joint = body.feet?.[i];
      foot.visible = !!joint && lift < 0.19 && body.group.visible;
      if (!foot.visible) continue;
      v.set(0, -0.012, 0.007).applyMatrix4(joint.matrixWorld);
      const support = y + (v.x - pos.x) * a + (v.z - pos.z) * b;
      const h = Math.max(0, v.y - support - 0.006);
      const width = 0.088 + h * 0.88;
      foot.position.set(v.x, support + 0.0002, v.z);
      foot.scale.set(width, 1, width * 1.35);
      foot.rotation.copy(shade.rotation);
      foot.material.opacity = 0.73 * Math.exp(-h * 21) * body.group.scale.x;
    }
  };
}
