(() => {
  const canvas = document.getElementById('shader');
  if (!canvas) return;

  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance'
  });

  if (!gl) return;

  const vertex = `
    attribute vec2 aPosition;
    void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
  `;

  const fragment = `
    precision mediump float;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;

    float blob(vec2 p, vec2 c, float radius, float softness) {
      return 1.0 - smoothstep(radius, radius + softness, length(p - c));
    }

    float band(float x, float center, float width) {
      return exp(-pow((x - center) / width, 2.0));
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution.xy;
      vec2 p = uv - 0.5;
      p.x *= uResolution.x / uResolution.y;
      float t = uTime * 0.52;

      vec2 drift = vec2(
        sin(t * 0.61) * 0.115 + cos(t * 0.23) * 0.055,
        cos(t * 0.49) * 0.090 + sin(t * 0.31) * 0.045
      );

      vec2 wp = p + drift;
      wp.x += sin(wp.y * 3.7 + t * 0.95) * 0.145;
      wp.y += sin(wp.x * 2.9 - t * 0.78) * 0.125;
      wp += vec2(
        sin((wp.x + wp.y) * 2.0 + t * 0.45),
        cos((wp.x - wp.y) * 2.4 - t * 0.38)
      ) * 0.075;

      vec2 m = uMouse - 0.5;
      m.x *= uResolution.x / uResolution.y;
      float md = length(wp - m);
      float mi = exp(-md * 3.6);
      wp += normalize(wp - m + vec2(0.0001)) * mi * 0.145;

      vec2 c1 = vec2(-0.45 + sin(t * 0.58) * 0.32, 0.15 + cos(t * 0.37) * 0.22);
      vec2 c2 = vec2(0.34 + cos(t * 0.43) * 0.30, -0.10 + sin(t * 0.51) * 0.25);
      vec2 c3 = vec2(0.08 + sin(t * 0.27) * 0.36, 0.42 + cos(t * 0.33) * 0.20);

      float b1 = blob(wp, c1, 0.38, 0.33);
      float b2 = blob(wp, c2, 0.44, 0.34);
      float b3 = blob(wp, c3, 0.31, 0.30);
      float ribbons = band(sin(wp.x * 2.1 + t * 0.55) + cos(wp.y * 2.7 - t * 0.35), 0.18, 0.85);
      ribbons += 0.55 * band(sin((wp.x + wp.y) * 3.2 - t * 0.45), -0.05, 0.55);
      float mass = clamp(b1 * 0.82 + b2 * 0.72 + b3 * 0.48, 0.0, 1.0);
      float shape = clamp(mass * 0.72 + ribbons * 0.22, 0.0, 1.0);

      vec3 color = mix(vec3(0.018, 0.019, 0.021), vec3(0.105, 0.110, 0.116), smoothstep(0.08, 0.72, shape));
      color = mix(color, vec3(0.245, 0.252, 0.260), smoothstep(0.48, 1.0, shape) * 0.34);
      float sheen = sin(wp.x * 4.4 - wp.y * 2.1 + t * 0.72) * 0.5 + 0.5;
      sheen = smoothstep(0.72, 0.97, sheen) * mass;
      color += sheen * vec3(0.080, 0.084, 0.090);
      color += mi * vec3(0.045, 0.050, 0.058);
      float vignette = 1.0 - smoothstep(0.28, 0.78, length((uv - 0.5) * vec2(0.9, 1.05)));
      color *= 0.70 + 0.38 * vignette;
      float grain = fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898, 78.233))) * 43758.5453);
      color += (grain - 0.5) * 0.009;
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    return shader;
  }

  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
  const aPosition = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(program, 'uTime');
  const uResolution = gl.getUniformLocation(program, 'uResolution');
  const uMouse = gl.getUniformLocation(program, 'uMouse');
  let mouseX = 0.5, mouseY = 0.5, targetMouseX = 0.5, targetMouseY = 0.5;

  window.addEventListener('pointermove', event => {
    targetMouseX = event.clientX / window.innerWidth;
    targetMouseY = 1 - event.clientY / window.innerHeight;
  });

  window.addEventListener('pointerleave', () => {
    targetMouseX = 0.5;
    targetMouseY = 0.5;
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.floor(window.innerWidth * dpr);
    const height = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }

  const start = performance.now();
  function render(now) {
    resize();
    mouseX += (targetMouseX - mouseX) * 0.075;
    mouseY += (targetMouseY - mouseY) * 0.075;
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
