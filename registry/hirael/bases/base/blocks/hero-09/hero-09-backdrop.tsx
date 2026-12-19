'use client';

import * as React from 'react';

type Rgb = [number, number, number];
interface Oklch {
  l: number;
  c: number;
  h: number;
}

interface Palette {
  base: Rgb;
  wisp: Rgb;
  sky: Rgb;
  deep: Rgb;
  blue: Rgb;
}

// Each stop is a shade of `--primary`: lightness set outright, chroma as a share of the primary's, hue as
// an offset from it. Mixing the raw primary into the background instead greys it out, which reads as a
// brown haze on dark canvases. `tint` is how far the stop moves off `--background`, so the wide stops
// stay close to the page and only the glows carry full color.
const SHADES = {
  light: {
    wisp: { l: 0.93, c: 0.45, h: 15, tint: 1 },
    sky: { l: 0.86, c: 0.7, h: 0, tint: 1 },
    deep: { l: 0.88, c: 0.55, h: -20, tint: 0.8 },
    blue: { l: 0.92, c: 0.4, h: -20, tint: 0.6 },
  },
  dark: {
    wisp: { l: 0.72, c: 0.8, h: -5, tint: 0.85 },
    sky: { l: 0.52, c: 0.85, h: -12, tint: 0.9 },
    deep: { l: 0.34, c: 0.65, h: -30, tint: 0.7 },
    blue: { l: 0.28, c: 0.5, h: -30, tint: 0.4 },
  },
} as const;

const createProbe = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;

  return canvas.getContext('2d', { willReadFrequently: true });
};

const resolveCssColor = (ctx: CanvasRenderingContext2D, value: string): Rgb | null => {
  // An unparseable value leaves fillStyle untouched, so a sentinel detects it.
  ctx.fillStyle = '#000000';
  ctx.fillStyle = value;
  if (ctx.fillStyle === '#000000' && value.trim() !== '#000000') return null;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  if (r === undefined || g === undefined || b === undefined) return null;

  return [r / 255, g / 255, b / 255];
};

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

const srgbToOklch = ([r, g, b]: Rgb): Oklch => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const okL = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const okA = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const okB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  return { l: okL, c: Math.hypot(okA, okB), h: (Math.atan2(okB, okA) * 180) / Math.PI };
};

const oklchToLinearSrgb = ({ l: okL, c, h }: Oklch): Rgb => {
  const rad = (h * Math.PI) / 180;
  const okA = c * Math.cos(rad);
  const okB = c * Math.sin(rad);
  const l = (okL + 0.3963377774 * okA + 0.2158037573 * okB) ** 3;
  const m = (okL - 0.1055613458 * okA - 0.0638541728 * okB) ** 3;
  const s = (okL - 0.0894841775 * okA - 1.291485548 * okB) ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};

const inGamut = (rgb: Rgb) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4);

// Reduce chroma to fit sRGB (CSS Color 4 gamut mapping); clipping channels would shift the hue.
const oklchToSrgb = (color: Oklch): Rgb => {
  let lo = 0;
  let hi = color.c;
  if (inGamut(oklchToLinearSrgb(color))) {
    lo = color.c;
  } else {
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearSrgb({ ...color, c: mid }))) lo = mid;
      else hi = mid;
    }
  }

  const [r, g, b] = oklchToLinearSrgb({ ...color, c: lo });
  const toChannel = (c: number) => Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, c)))));

  return [toChannel(r), toChannel(g), toChannel(b)];
};

// Oklab, not Oklch: interpolating hue would sweep a cream background to the cool accent through green.
const mixOklab = (a: Oklch, b: Oklch, t: number): Oklch => {
  const toAB = ({ c, h }: Oklch) => {
    const rad = (h * Math.PI) / 180;

    return [c * Math.cos(rad), c * Math.sin(rad)] as const;
  };
  const [aA, aB] = toAB(a);
  const [bA, bB] = toAB(b);
  const okA = aA + (bA - aA) * t;
  const okB = aB + (bB - aB) * t;

  return {
    l: a.l + (b.l - a.l) * t,
    c: Math.hypot(okA, okB),
    h: (Math.atan2(okB, okA) * 180) / Math.PI,
  };
};

const buildPalette = (): Palette | null => {
  const probe = createProbe();
  if (!probe) return null;
  const styles = getComputedStyle(document.documentElement);
  const backgroundRgb = resolveCssColor(probe, styles.getPropertyValue('--background'));
  const primaryRgb = resolveCssColor(probe, styles.getPropertyValue('--primary'));
  if (!backgroundRgb || !primaryRgb) return null;

  const background = srgbToOklch(backgroundRgb);
  const primary = srgbToOklch(primaryRgb);
  const shades = background.l < 0.5 ? SHADES.dark : SHADES.light;
  const shade = ({ l, c, h, tint }: (typeof shades)[keyof typeof shades]) =>
    oklchToSrgb(mixOklab(background, { l, c: primary.c * c, h: primary.h + h }, tint));

  return {
    base: backgroundRgb,
    wisp: shade(shades.wisp),
    sky: shade(shades.sky),
    deep: shade(shades.deep),
    blue: shade(shades.blue),
  };
};

const VERTEX_SHADER = 'attribute vec4 p;void main(){gl_Position=p;}';

const FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_dark;
  uniform vec3 u_base;
  uniform vec3 u_wisp;
  uniform vec3 u_sky;
  uniform vec3 u_deep;
  uniform vec3 u_blue;
  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
  vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
  float snoise(vec2 v){
    const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
    vec2 i=floor(v+dot(v,C.yy));
    vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
    vec4 x12=x0.xyxy+C.xxzz;
    x12.xy-=i1;
    i=mod289(i);
    vec3 pv=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
    vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);
    m=m*m;m=m*m;
    vec3 x=2.*fract(pv*C.www)-1.;
    vec3 h=abs(x)-.5;
    vec3 ox=floor(x+.5);
    vec3 a0=x-ox;
    m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
    vec3 g;
    g.x=a0.x*x0.x+h.x*x0.y;
    g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.*dot(m,g);
  }
  void main(){
    vec2 st=gl_FragCoord.xy/u_resolution.xy;
    vec2 asp=st; asp.x*=u_resolution.x/u_resolution.y;
    float t=u_time*0.12;
    vec2 uv=st;
    uv.x+=snoise(asp*1.5+vec2(t*.4,t*.3))*0.25;
    uv.y+=snoise(asp*1.995-vec2(t*.2,t*.5))*0.25;
    float n1=snoise(uv*1.2+vec2(t,0.))*.5+.5;
    float n2=snoise(uv*1.5-vec2(0.,t*.6))*.5+.5;
    float n3=snoise(uv*1.3+vec2(-t*.5,t*.3))*.5+.5;
    vec3 bg=mix(u_base,u_blue,clamp(uv.x+n1*.4,0.,1.));
    bg=mix(bg,u_sky,smoothstep(.2,.9,n2*(1.2-uv.x)*uv.y));
    bg=mix(bg,u_deep,smoothstep(.1,.8,n1*uv.x*(1.1-uv.y)));
    bg=mix(bg,u_wisp,smoothstep(.3,1.,n3*(1.-uv.y)*uv.x*1.5));
    float grain=fract(sin(dot(gl_FragCoord.xy+u_time*100.,vec2(12.9898,78.233)))*43758.5453123);
    gl_FragColor=vec4(bg+(grain-.5)*mix(0.015,0.04,u_dark),1.);
  }
`;

const compile = (gl: WebGLRenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  return shader;
};

// Outside the component: the React Compiler reads WebGL's `gl.useProgram` as a hook call.
const startBackdrop = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext('webgl');
  if (!gl) return;

  const program = gl.createProgram();
  const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!program || !vertexShader || !fragmentShader) return;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([1, -1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);

  const position = gl.getAttribLocation(program, 'p');
  const uResolution = gl.getUniformLocation(program, 'u_resolution');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const start = Date.now();

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let frame = 0;
  let running = false;
  let ready = false;
  // Assume on-screen so the hero paints at load; the observer's first callback corrects it.
  let onScreen = true;

  const draw = () => {
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(position);
    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, still ? 0 : (Date.now() - start) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (running && !still) frame = requestAnimationFrame(draw);
  };

  const play = () => {
    if (running || !ready || !onScreen || document.hidden) return;
    running = true;
    frame = requestAnimationFrame(draw);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  // Next frame: the theme toggle flips the class in a parent effect, which runs after this one.
  const paletteFrame = requestAnimationFrame(() => {
    const palette = buildPalette();
    if (!palette) return;

    gl.useProgram(program);
    gl.uniform3fv(gl.getUniformLocation(program, 'u_base'), palette.base);
    gl.uniform3fv(gl.getUniformLocation(program, 'u_wisp'), palette.wisp);
    gl.uniform3fv(gl.getUniformLocation(program, 'u_sky'), palette.sky);
    gl.uniform3fv(gl.getUniformLocation(program, 'u_deep'), palette.deep);
    gl.uniform3fv(gl.getUniformLocation(program, 'u_blue'), palette.blue);
    gl.uniform1f(gl.getUniformLocation(program, 'u_dark'), srgbToOklch(palette.base).l < 0.5 ? 1 : 0);
    ready = true;
    play();
  });

  const observer = new IntersectionObserver(
    (entries) => {
      onScreen = entries[0]?.isIntersecting ?? false;
      if (onScreen) play();
      else pause();
    },
    { rootMargin: '200px' },
  );
  observer.observe(canvas);

  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener('visibilitychange', onVisibility);

  // Resizing the backing store clears the canvas, so repaint even when parked on a still frame.
  const onResize = () => {
    if (ready && still) draw();
  };
  window.addEventListener('resize', onResize);

  return () => {
    cancelAnimationFrame(paletteFrame);
    pause();
    observer.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('resize', onResize);
  };
};

interface Hero09BackdropProps {
  className?: string;
}

const Hero09Backdrop = ({ className }: Hero09BackdropProps) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [themeTick, setThemeTick] = React.useState(0);

  React.useEffect(() => {
    const observer = new MutationObserver(() => setThemeTick((tick) => tick + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onMedia = () => setThemeTick((tick) => tick + 1);
    media.addEventListener('change', onMedia);

    return () => {
      observer.disconnect();
      media.removeEventListener('change', onMedia);
    };
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return startBackdrop(canvas);
  }, [themeTick]);

  return <canvas ref={canvasRef} data-slot="hero-09-backdrop" aria-hidden className={className} />;
};

export default Hero09Backdrop;
