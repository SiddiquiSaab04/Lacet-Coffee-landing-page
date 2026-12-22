import { useEffect, useRef } from 'react'
import { isCalm } from '../lib/capability'
import { sampleTone, type ToneKind } from '../lib/journey'
import { gsap } from '../lib/scroll'

const vertex = `attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`
const fragment = `precision highp float;
uniform vec2 r; uniform float t,k,g,m; uniform vec3 a,b;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return n(p)*.55+n(p*2.1+3.1)*.3+n(p*4.3+7.7)*.15; }
void main(){
  vec2 u=gl_FragCoord.xy/r; float asp=r.x/r.y; vec2 q=vec2(u.x*asp,u.y); float d;
  if(m<.5){ // liquid: rises from below, thick and uneven
    float w=fbm(vec2(q.x*1.5,t*.12+k*1.6))*.55+sin(q.x*2.3+k*5.)*.07; d=k*1.75-.12-u.y-w*(1.-abs(k*2.-1.)*.4);
  } else if(m<1.5){ // fold: the switchback, a zigzag edge crossing on the diagonal
    float z=abs(fract(u.y*2.5+.15)*2.-1.); d=k*2.05-.05-(u.x*.72+(1.-u.y)*.34)-z*.32*(1.-k*.4);
  } else { // bloom: a drop spreading through milk
    vec2 c=(u-.5)*vec2(asp,1.); float w=fbm(c*2.2+k)*.6; d=k*(1.25+asp*.75)-length(c)-w*.62*sin(min(1.,k*1.1)*3.1416)-.02;
  }
  float e=smoothstep(-.0025,.0025,d); vec3 c=mix(a,b,e);
  float inside=step(0.,d), live=step(.001,k)*step(k,.999);
  c*=1.-.28*live*(1.-inside)*exp(d*16.);              // shadow the edge casts
  c+=b*.16*live*inside*exp(-d*30.);                    // lit lip
  vec2 lc=u-vec2(.56,.56); float l=exp(-dot(lc*vec2(1.15,1.5),lc*vec2(1.15,1.5))*2.6);
  c*=mix(1.,.80+.34*l,g); c+=g*.022*(fbm(q*2.+t*.03)-.5);
  c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.018*g;
  gl_FragColor=vec4(c,1.);
}`

const kinds: Record<ToneKind, number> = { liquid: 0, fold: 1, bloom: 2 }
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

const createPainter = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(program, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
  const at = Object.fromEntries(['r', 't', 'k', 'g', 'm', 'a', 'b'].map((name) => [name, gl.getUniformLocation(program, name)]))
  return (time: number, from: string, to: string, progress: number, glow: number, kind: ToneKind) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at.r, canvas.width, canvas.height)
    gl.uniform1f(at.t, time)
    gl.uniform1f(at.k, progress)
    gl.uniform1f(at.g, glow)
    gl.uniform1f(at.m, kinds[kind])
    gl.uniform3fv(at.a, rgb(from))
    gl.uniform3fv(at.b, rgb(to))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

/** Full-page colour. Repaints only while the colour is changing. */
export const Backdrop = () => {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const paint = createPainter(canvas)
    let last = ''
    let ink = ''
    const resize = () => {
      const scale = Math.min(1, 1600 / innerWidth)
      canvas.width = Math.round(innerWidth * scale)
      canvas.height = Math.round(innerHeight * scale)
      last = ''
    }
    const tick = (time: number) => {
      const tone = sampleTone(scrollY)
      if (!tone) return
      const progress = isCalm ? Math.round(tone.progress) : tone.progress
      const key = `${tone.index}:${progress.toFixed(4)}:${tone.to.color}`
      if (key === last) return
      last = key
      const glow = tone.from.glow + (tone.to.glow - tone.from.glow) * progress
      if (paint) paint(time, tone.from.color, tone.to.color, progress, glow, tone.to.kind)
      else canvas.style.background = progress > 0.5 ? tone.to.color : tone.from.color
      const nextInk = progress > 0.55 ? tone.to.ink : tone.from.ink
      if (nextInk !== ink) document.documentElement.style.setProperty('--ink', (ink = nextInk))
    }
    resize()
    addEventListener('resize', resize)
    gsap.ticker.add(tick)
    return () => {
      removeEventListener('resize', resize)
      gsap.ticker.remove(tick)
    }
  }, [])
  return <canvas ref={ref} className="backdrop" aria-hidden />
}
