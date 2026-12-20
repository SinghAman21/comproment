import {
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  WebGLRenderer,
  OrthographicCamera,
  LinearFilter,
} from "three";
import { projects } from "./projects";

export function createView(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
) {
  const context = canvas.getContext("webgl2", { alpha: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const geometry = new PlaneGeometry(2, 2);
  const meshes = images.map((img, i) => {
    const texture = new Texture(img);
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    const material = new ShaderMaterial({
      transparent: true,
      uniforms: {
        photo: { value: texture },
        focus: { value: projects[i].focus },
        ratio: { value: 1 },
        light: { value: 0 },
        alpha: { value: 1 },
        slope: { value: 0 },
      },
      vertexShader: `varying vec2 v; uniform float slope;
 void main(){v=uv; vec3 p=position; p.y*=1.+p.x*slope;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform sampler2D photo; uniform float ratio,focus,light,alpha; varying vec2 v;
 void main(){
 vec2 crop=min(vec2(1.),vec2(ratio,1./ratio));
 vec3 rgb=texture2D(photo,v*crop+vec2(focus,.5)*(1.-crop)).rgb;
 float grey=dot(rgb,vec3(.2126,.7152,.0722))*.38;
 gl_FragColor=vec4(mix(vec3(grey),rgb,light),alpha);
 }`,
    });
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);
    return mesh;
  });
  let w = 0,
    h = 0;
  return {
    draw(
      i: number,
      x: number,
      width: number,
      height: number,
      slope: number,
      light: number,
      alpha: number,
    ) {
      const mesh = meshes[i],
        img = images[i],
        u = mesh.material.uniforms;
      mesh.visible =
        x + width / 2 > 0 && x - width / 2 < 1 && img.naturalWidth > 0;
      if (!mesh.visible) return;
      if (!u.photo.value.version) u.photo.value.needsUpdate = true;
      mesh.position.x = x * 2 - 1;
      mesh.scale.set(width, height, 1);
      u.ratio.value =
        (width * innerWidth * img.naturalHeight) /
        (height * innerHeight * img.naturalWidth);
      u.slope.value = slope;
      u.light.value = light;
      u.alpha.value = alpha;
    },
    paint(width: number, height: number) {
      if (w !== width || h !== height) {
        w = width;
        h = height;
        renderer.setSize(w, h);
      }
      renderer.render(scene, camera);
      return !context.isContextLost();
    },
    dispose() {
      meshes.forEach(({ material }) => {
        material.uniforms.photo.value.dispose();
        material.dispose();
      });
      geometry.dispose();
      renderer.dispose();
    },
  };
}
