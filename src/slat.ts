// Compact WebGL "slat" renderer: redraws an image/canvas as vertical bars whose width follows brightness.
export type SlatOpts = { src: CanvasImageSource & { width?: number; height?: number }; cols: number; rows: number; fill: [number, number, number]; invert?: boolean; flipX?: boolean; gamma?: number; bp?: number; wp?: number };

const VS = 'attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x*.5+.5,1.-(a.y*.5+.5));gl_Position=vec4(a,0.,1.);}';
const FS = `precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec2 grid;uniform vec3 fill;uniform float p,inv,bp,wp,gm,flip;
void main(){vec2 g=uv*grid;vec2 ci=floor(g);vec2 f=fract(g);vec2 c=(ci+.5)/grid;if(flip>.5)c.x=1.-c.x;
vec4 s=texture2D(t,c);float v=(s.r+s.g+s.b)/3.;v=clamp((v*255.-bp)/(wp-bp),0.,1.);v=pow(v,gm);
float w=(inv>.5?v:1.-v)*1.04-.02;w*=p;float a=step(abs(f.x-.5),w*.5);gl_FragColor=vec4(fill,a);}`;

export function slat(canvas: HTMLCanvasElement, o: SlatOpts) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
  if (!gl) throw new Error('no webgl');
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));

  let p = 0;
  const upload = () => {
    // Average the source down to (cols*3 x rows*3) by repeated halving, cover-fitted to the canvas aspect.
    const sw = (o.src.width as number) || 1, sh2 = (o.src.height as number) || 1;
    const ar = (o.cols) / (o.rows) * (canvas.clientHeight && canvas.clientWidth ? (canvas.clientHeight / canvas.clientWidth) * (o.rows / o.cols) * (o.cols / o.rows) : 1);
    const want = canvas.clientWidth && canvas.clientHeight ? canvas.clientWidth / canvas.clientHeight : ar;
    let cw = sw, ch = sw / want; if (ch > sh2) { ch = sh2; cw = sh2 * want; }
    let cur: CanvasImageSource = o.src, sx = (sw - cw) / 2, sy = (sh2 - ch) / 2, w = cw, h = ch;
    const tw = o.cols * 3, th = o.rows * 3;
    while (w / 2 > tw && h / 2 > th) {
      const c = document.createElement('canvas'); c.width = Math.ceil(w / 2); c.height = Math.ceil(h / 2);
      const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
      x.drawImage(cur, sx, sy, w, h, 0, 0, c.width, c.height); cur = c; sx = sy = 0; w = c.width; h = c.height;
    }
    const f = document.createElement('canvas'); f.width = tw; f.height = th;
    const fx = f.getContext('2d')!; fx.fillStyle = '#000'; fx.fillRect(0, 0, tw, th); fx.imageSmoothingQuality = 'high';
    fx.drawImage(cur, sx, sy, w, h, 0, 0, tw, th);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f);
  };
  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('grid'), o.cols, o.rows); gl.uniform3f(U('fill'), ...o.fill);
    gl.uniform1f(U('p'), p); gl.uniform1f(U('inv'), o.invert ? 1 : 0); gl.uniform1f(U('flip'), o.flipX ? 1 : 0);
    gl.uniform1f(U('bp'), o.bp ?? 0); gl.uniform1f(U('wp'), o.wp ?? 255); gl.uniform1f(U('gm'), o.gamma ?? 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const resize = () => {
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * d)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * d));
    upload(); draw();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  return { set(v: number) { p = v; draw(); }, destroy() { ro.disconnect(); } };
}
