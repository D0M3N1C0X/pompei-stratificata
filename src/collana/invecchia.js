/* =====================================================================
   IL PIEDE DEI MURI

   Dove il muro tocca la strada si sporca: la terra e il fango che gli
   schizzano addosso quando piove, l'umidità che risale, le ruote e i
   piedi. Una fascia più scura e più bruna alta circa un metro, con il
   bordo irregolare, e sotto i 35 cm gli schizzi. Sopra, a scelta, le
   colature verticali e le macchie larghe che rompono la ripetizione di
   una texture su una parete lunga.

   È una scelta d'aspetto [disegno], uguale per tutti i muri: non dice
   come fosse sporco un muro preciso.

   La quota del suolo sotto il muro si dà in uno di due modi:
   · quota: { value } — un numero solo (Pompei: il suolo o il deposito);
   · mappa delle quote: impostaQuota(texture, box) — una texture vista
     dall'alto, canale rosso in metri × scala, per una città su un colle
     (Firenze). box = [x0, z0, 1/larghezza, 1/profondità].

   Si somma agli onBeforeCompile che il materiale ha già (si concatena).
   metri: quanti metri vale un'unità della scena (Pompei 4, Firenze 1).
   ===================================================================== */
import { Vector4 } from 'three';

export function creaInvecchia({ metri = 1, piede = 1.1, forza = 1, colature = 0, macchie = 0, quota = null } = {}){
  const uni = {
    uInvMetri: { value: metri },
    uInvPiede: { value: piede },
    uInvForza: { value: forza },
    uInvCol:   { value: colature },
    uInvMac:   { value: macchie },
    uInvQuota: quota ?? { value: 0 },
    uInvMappa: { value: null },
    uInvBox:   { value: new Vector4() },
    uInvScala: { value: 1 }
  };

  function applica(mat){
    const prima = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if(prima) prima.call(mat, sh, r);
      Object.assign(sh.uniforms, uni);
      const mappa = !!uni.uInvMappa.value;
      sh.vertexShader = 'varying vec3 vInvP;\nvarying float vInvNy;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{
  vec4 iw = vec4( transformed, 1.0 );
  vec3 inn = objectNormal;
  #ifdef USE_BATCHING
    iw = batchingMatrix * iw;
    inn = mat3( batchingMatrix ) * inn;
  #endif
  #ifdef USE_INSTANCING
    iw = instanceMatrix * iw;
    inn = mat3( instanceMatrix ) * inn;
  #endif
  vInvP = ( modelMatrix * iw ).xyz;
  vInvNy = normalize( mat3( modelMatrix ) * inn ).y;
}`);
      sh.fragmentShader = `varying vec3 vInvP;
varying float vInvNy;
uniform float uInvMetri, uInvPiede, uInvForza, uInvCol, uInvMac, uInvQuota, uInvScala;
uniform sampler2D uInvMappa;
uniform vec4 uInvBox;
float hInv( vec2 p ){ return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float nInv( vec2 p ){
  vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( hInv( i ), hInv( i + vec2( 1, 0 ) ), f.x ), mix( hInv( i + vec2( 0, 1 ) ), hInv( i + vec2( 1, 1 ) ), f.x ), f.y );
}
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 pm = vInvP * uInvMetri;                       // in metri
  float suolo = ${mappa ? 'texture2D( uInvMappa, ( vInvP.xz - uInvBox.xy ) * uInvBox.zw ).r * uInvScala' : 'uInvQuota * uInvMetri'};
  float h = pm.y - suolo;
  float vert = 1.0 - smoothstep( 0.45, 0.8, abs( vInvNy ) );
  float lungo = pm.x + pm.z;                          // lungo la parete, quale che sia
  float bordo = uInvPiede * ( 0.7 + 0.6 * nInv( vec2( lungo * 0.8, 3.7 ) ) );
  float fascia = ( 1.0 - smoothstep( bordo * 0.35, bordo, h ) ) * step( -0.4, h );
  float schizzi = ( 1.0 - smoothstep( 0.0, 0.35, h ) ) * step( -0.4, h ) * ( 0.45 + 0.55 * nInv( vec2( lungo * 9.0, h * 14.0 ) ) );
  float k = clamp( fascia * 0.42 + schizzi * 0.3, 0.0, 0.7 ) * vert * uInvForza;
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.6, 0.53, 0.46 ), k );
  if( uInvCol > 0.0 ){
    float c = nInv( vec2( lungo * 1.6, pm.y * 0.12 + 3.1 ) ) * 0.75 + nInv( vec2( lungo * 5.0, pm.y * 0.3 ) ) * 0.25;
    diffuseColor.rgb *= 1.0 - 0.2 * uInvCol * smoothstep( 0.56, 0.9, c ) * vert;
  }
  if( uInvMac > 0.0 ){
    float m = nInv( pm.xz * 0.09 + pm.y * 0.03 ) * 0.6 + nInv( pm.xz * 0.37 + 7.0 + pm.y * 0.1 ) * 0.4;
    diffuseColor.rgb *= mix( 1.0, 0.86 + 0.26 * m, uInvMac );
  }
}`);
    };
    const chiave = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.customProgramCacheKey = () => chiave + '|invecchia' + (uni.uInvMappa.value ? 'M' : '');
    mat.needsUpdate = true;
  }

  return {
    uni, applica,
    /** La mappa delle quote: texture (canale rosso = quota / scala), box [x0, z0, 1/lx, 1/lz]. */
    impostaQuota(tex, box, scala = 1){
      const cambia = !uni.uInvMappa.value !== !tex;
      uni.uInvMappa.value = tex; uni.uInvBox.value.set(...box); uni.uInvScala.value = scala;
      return cambia;     // true: i materiali vanno ricompilati (needsUpdate)
    }
  };
}
