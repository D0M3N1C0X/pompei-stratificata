/* =====================================================================
   LA FOSCHIA D'ALTEZZA

   La nebbia di three.js dipende solo dalla distanza: una montagna lontana
   sparisce tutta, cima compresa, come la pianura ai suoi piedi. L'aria
   vera è più carica di umidità e di polvere in basso: qui la nebbia si
   dirada salendo, con una legge esponenziale (si dimezza ogni `spessore`
   × 0,69 metri sopra `base`), integrata lungo lo sguardo fra l'occhio e
   il punto guardato. Da lontano la pianura sfuma, la cima resta netta.

   `fondo` è quanta nebbia resta comunque, anche in alto (0–1): senza, il
   cielo dietro una cima alta e la cima stessa si staccherebbero troppo.

   Vale per la nebbia lineare (Fog) e per quella esponenziale (FogExp2),
   per tutti i materiali che usano la nebbia: cambia i pezzi di shader
   comuni di three.js, quindi va installata prima di disegnare la prima
   volta. Le misure sono in unità della scena (metri × 1/metri).
   ===================================================================== */
import { ShaderChunk } from 'three';

export function installaFoschiaAltezza({ metri = 1, base = 0, spessore = 90, fondo = 0.3 } = {}){
  const f = x => (+x).toFixed(5);
  const k = f(metri / spessore), b = f(base / metri), m = f(fondo);
  ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogMondo;
#endif`;
  ShaderChunk.fog_vertex = `#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  // dal punto di vista al mondo: la matrice di vista è una rotazione più una traslazione
  vFogMondo = transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz );
#endif`;
  ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float vFogDepth;
  varying vec3 vFogMondo;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  // quanto è densa in media l'aria lungo lo sguardo, rispetto a quella alla base
  float foschiaAltezza(){
    float y0 = cameraPosition.y - ${b}, y1 = vFogMondo.y - ${b};
    float a = exp( - ${k} * max( y0, 0.0 ) ), c = exp( - ${k} * max( y1, 0.0 ) );
    float dy = max( y1, 0.0 ) - max( y0, 0.0 );
    float media = abs( dy ) > 0.01 ? ( a - c ) / ( ${k} * dy ) : a;
    return mix( ${m}, 1.0, clamp( media, 0.0, 1.0 ) );
  }
#endif`;
  ShaderChunk.fog_fragment = `#ifdef USE_FOG
  float hFog = foschiaAltezza();
  #ifdef FOG_EXP2
    float dFog = fogDensity * hFog * vFogDepth;
    float fogFactor = 1.0 - exp( - dFog * dFog );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth ) * hFog;
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;
}
