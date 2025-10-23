import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

/**
 * El componente principal de la App
 */
export default function App() {
    // Estado para todos nuestros controles
    const [displacementScale, setDisplacementScale] = useState(0.15);
    const [ambientIntensity, setAmbientIntensity] = useState(1.0);
    const [pointIntensity, setPointIntensity] = useState(2.0);
    const [pointColor, setPointColor] = useState('#ffffff'); // Estado para el color
    const [pointZ, setPointZ] = useState(1.5); // Estado para la distancia Z

    return (
        <>
            {/* --- PANEL DE CONTROL --- */}
            <div style={{
                position: 'absolute',
                top: 10,
                left: 10,
                zIndex: 10,
                color: 'black',
                fontFamily: 'monospace',
                background: 'rgba(255, 255, 255, 0.7)',
                padding: '15px',
                borderRadius: '10px',
                border: '1px solid #ccc',
                display: 'grid', // Usamos grid para alinear todo
                gridTemplateColumns: 'auto 1fr auto', // Col: Label, Slider, Valor
                gap: '5px 10px', // Espaciado
                alignItems: 'center'
            }}>
                {/* --- Control de Profundidad --- */}
                <label htmlFor="depthSlider">Profundidad:</label>
                <input
                    id="depthSlider" type="range" min="0" max="0.5" step="0.01"
                    value={displacementScale}
                    onChange={(e) => setDisplacementScale(parseFloat(e.target.value))}
                />
                <span>{displacementScale.toFixed(2)}</span>

                {/* --- Control de Luz Ambiental --- */}
                <label htmlFor="ambientSlider">Luz Ambiental:</label>
                <input
                    id="ambientSlider" type="range" min="0" max="3" step="0.1"
                    value={ambientIntensity}
                    onChange={(e) => setAmbientIntensity(parseFloat(e.target.value))}
                />
                <span>{ambientIntensity.toFixed(1)}</span>

                {/* --- Control de Intensidad Puntual --- */}
                <label htmlFor="pointIntensitySlider">Int. Puntual:</label>
                <input
                    id="pointIntensitySlider" type="range" min="0" max="5" step="0.1"
                    value={pointIntensity}
                    onChange={(e) => setPointIntensity(parseFloat(e.target.value))}
                />
                <span>{pointIntensity.toFixed(1)}</span>

                {/* --- Control de Distancia Z Puntual --- */}
                <label htmlFor="pointZSlider">Distancia Z:</label>
                <input
                    id="pointZSlider" type="range" min="-2" max="5" step="0.1"
                    value={pointZ}
                    onChange={(e) => setPointZ(parseFloat(e.target.value))}
                />
                <span>{pointZ.toFixed(1)}</span>

                {/* --- Control de Color Puntual --- */}
                <label htmlFor="pointColorPicker">Color Puntual:</label>
                <input
                    id="pointColorPicker" type="color"
                    value={pointColor}
                    onChange={(e) => setPointColor(e.target.value)}
                    style={{ gridColumn: '2 / span 2' }} // Hacemos que ocupe 2 columnas
                />
            </div>

            <Canvas camera={{ position: [0, 0, 2.5] }}>
                <color attach="background" args={['white']} />
                <OrbitControls enableDamping />

                {/* Pasamos todos los estados como props a la escena */}
                <SceneContent
                    displacementScale={displacementScale}
                    ambientIntensity={ambientIntensity}
                    pointIntensity={pointIntensity}
                    pointColor={pointColor}
                    pointZ={pointZ}
                />
            </Canvas>
        </>
    )
}

/**
 * Este componente contiene la lógica principal de la escena.
 */
function SceneContent({
                          displacementScale,
                          ambientIntensity,
                          pointIntensity,
                          pointColor,
                          pointZ
                      }) {

    const { colorMap, normalMap, displacementMap, alphaMap } = useMemo(() => {
        const textureLoader = new THREE.TextureLoader();
        const basePath = 'media/lando-head/';

        const _colorMap = textureLoader.load(basePath + 'diffuse.webp');
        const _alphaMap = textureLoader.load(basePath + 'alpha.webp');
        const _normalMap = textureLoader.load(basePath + 'normal.webp');
        const _displacementMap = textureLoader.load(basePath + 'depth.webp');

        const textures = [_colorMap, _alphaMap, _normalMap, _displacementMap];
        textures.forEach((tex) => {
            tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
        });

        return {
            colorMap: _colorMap,
            normalMap: _normalMap,
            displacementMap: _displacementMap,
            alphaMap: _alphaMap
        };
    }, []);


    const lightRef = useRef();

    useFrame((state) => {
        const pointer = state.pointer;
        const viewport = state.viewport;

        if (lightRef.current) {
            lightRef.current.position.x = (pointer.x * viewport.width) / 2;
            lightRef.current.position.y = (pointer.y * viewport.height) / 2;
            lightRef.current.position.z = pointZ;
        }
    });

    return (
        <>
            <ambientLight intensity={ambientIntensity} />
            <pointLight
                ref={lightRef}
                intensity={pointIntensity}
                position={[0, 0, pointZ]}
                color={pointColor}
            />

            <mesh>
                <planeGeometry args={[2, 2, 200, 200]} />
                <meshStandardMaterial
                    map={colorMap}
                    normalMap={normalMap}

                    displacementMap={displacementMap}
                    displacementScale={displacementScale}

                    alphaMap={alphaMap}
                    transparent={true}
                />
            </mesh>
        </>
    );
}