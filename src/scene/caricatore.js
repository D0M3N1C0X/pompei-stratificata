/* =====================================================================
   IL CARICATORE DEI MODELLI

   Dal 16 dicembre 2026 i .glb pubblicati (figure, animali, modelli) sono
   compressi con meshopt da scripts/sito.js (gltfpack -cc -noq): circa il 44%
   in meno, senza toccare le posizioni dei vertici, che figure.js legge per
   cuocere i movimenti. Ogni GLTFLoader del progetto passa da qui, così sa
   leggerli; i .glb non compressi (in sviluppo, npm run dev) si leggono uguali.
   ===================================================================== */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export function caricatoreGLTF(){
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}
