import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
    ContactShadows,
    Environment,
    Lightformer,
    Line,
    OrbitControls,
    RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';

export type StudioMode = 'overview' | 'construction' | 'compartments' | 'materials' | 'home_fit';
export type StudioCameraView = 'perspective' | 'front' | 'side' | 'macro' | 'corridor';
export type StudioHotspotId = 'lock' | 'chassis' | 'louvers' | 'pivot';
type OverlayAnchorKey =
    | 'dim-h'
    | 'dim-w'
    | 'dim-d'
    | 'part-anchors'
    | 'part-linkage'
    | 'part-shell'
    | 'part-tray'
    | 'comp-proj'
    | 'mat-coat'
    | 'fit-walkway'
    | 'fit-mop'
    | 'fit-reclaimed'
    | StudioHotspotId;

const STUDIO_HOTSPOTS_META: Array<{ id: StudioHotspotId; num: string; label: string }> = [
    { id: 'lock', num: '1', label: 'Chrome Cam Lock' },
    { id: 'chassis', num: '2', label: '152 mm CRCA Steel Shell' },
    { id: 'louvers', num: '3', label: 'Laser-Cut X Louvers' },
    { id: 'pivot', num: '4', label: 'Synchronized Steel Pivot' },
];

export interface ThreeRackCanvasProps {
    studioMode: StudioMode;
    shelvesCount: number;
    lockCount: number;
    heightMm: number;
    widthMm: number;
    depthMm: number;
    frameHex: string;
    doorHex: string;
    tiltProgress: number; // 0 (closed flush) -> 1 (42 deg full tilt)
    explodeProgress: number; // 0 (assembled) -> 1 (full CAD exploded)
    showDimensions: boolean;
    dimensionUnit: 'mm' | 'in';
    airflowXray: boolean;
    materialXray: boolean;
    corridorWidthMm: number;
    compareBulkyRack: boolean;
    paused: boolean;
    cameraView: StudioCameraView;
    zoomDelta: number;
    cameraCommandNonce: number;
    showHotspots: boolean;
    activeHotspotId: StudioHotspotId | null;
    onSelectHotspot: (id: StudioHotspotId) => void;
    inViewport?: boolean;
}

/**
 * Generates a fine procedural micro-grain powder-coat normal/bump texture once in memory
 * (zero external network fetches, authentic satin industrial stipple finish).
 */
function usePowderCoatBumpTexture(): THREE.CanvasTexture | null {
    const texture = useMemo(() => {
        if (typeof document === 'undefined') return null;
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        const imgData = ctx.createImageData(size, size);
        let seed = 4219;
        for (let i = 0; i < imgData.data.length; i += 4) {
            seed = (seed * 16807) % 2147483647;
            const n = 112 + (seed % 32);
            imgData.data[i] = n;
            imgData.data[i + 1] = n;
            imgData.data[i + 2] = n;
            imgData.data[i + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(5, 5);
        tex.needsUpdate = true;
        return tex;
    }, []);

    useEffect(() => {
        return () => {
            texture?.dispose();
        };
    }, [texture]);

    return texture;
}

interface SculptedShoePairProps {
    position: [number, number, number];
    upperColor: string;
    accentColor: string;
}

const SculptedShoePair: React.FC<SculptedShoePairProps> = ({
    position,
    upperColor,
    accentColor,
}) => (
    <group position={position} rotation={[0.18, 0, 0]}>
        {[-0.032, 0.032].map((xOff, idx) => (
            <group key={idx} position={[xOff, 0, 0]} rotation={[0, idx === 0 ? 0.06 : -0.06, 0]}>
                {/* Cushioned crisp white sneaker/loafer outsole */}
                <RoundedBox
                    args={[0.048, 0.175, 0.018]}
                    radius={0.008}
                    smoothness={2}
                    position={[0, 0, 0.026]}
                    castShadow
                >
                    <meshStandardMaterial color="#F2F4F7" roughness={0.62} />
                </RoundedBox>
                {/* Contoured vamp / upper */}
                <RoundedBox
                    args={[0.044, 0.16, 0.046]}
                    radius={0.014}
                    smoothness={3}
                    position={[0, -0.004, -0.002]}
                    castShadow
                >
                    <meshStandardMaterial color={upperColor} roughness={0.68} metalness={0.04} />
                </RoundedBox>
                {/* Collar & heel counter */}
                <RoundedBox
                    args={[0.042, 0.056, 0.058]}
                    radius={0.012}
                    smoothness={2}
                    position={[0, 0.054, -0.006]}
                    castShadow
                >
                    <meshStandardMaterial color={accentColor} roughness={0.58} />
                </RoundedBox>
            </group>
        ))}
    </group>
);

const ChromeCamLockAssembly: React.FC<{ position: [number, number, number] }> = ({ position }) => (
    <group position={position}>
        {/* Polished stainless outer rosette collar */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.021, 0.023, 0.007, 32]} />
            <meshPhysicalMaterial
                color="#F2F6FA"
                metalness={0.96}
                roughness={0.12}
                clearcoat={0.5}
            />
        </mesh>
        {/* Inner cam barrel */}
        <mesh position={[0, 0, 0.006]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.015, 0.008, 28]} />
            <meshPhysicalMaterial color="#DCE4EC" metalness={0.94} roughness={0.16} />
        </mesh>
        {/* Keyway slot */}
        <mesh position={[0, 0, 0.0105]}>
            <boxGeometry args={[0.0032, 0.015, 0.002]} />
            <meshStandardMaterial color="#0A1424" roughness={0.9} />
        </mesh>
        {/* Chrome split key-ring */}
        <mesh position={[0, -0.013, 0.015]} rotation={[0.14, 0, 0]} castShadow>
            <torusGeometry args={[0.012, 0.0018, 12, 24]} />
            <meshPhysicalMaterial color="#E6EDF4" metalness={0.95} roughness={0.14} />
        </mesh>
        {/* Twin hanging steel keys */}
        {[
            { rotZ: 0.06, zOff: 0.017, color: '#D9E2EC' },
            { rotZ: -0.11, zOff: 0.013, color: '#BCC8D6' },
        ].map((k, idx) => (
            <group key={idx} position={[0, -0.022, k.zOff]} rotation={[0.06, 0, k.rotZ]}>
                {/* Key bow head */}
                <RoundedBox
                    args={[0.019, 0.02, 0.0028]}
                    radius={0.004}
                    smoothness={2}
                    position={[0, -0.006, 0]}
                    castShadow
                >
                    <meshPhysicalMaterial color={k.color} metalness={0.92} roughness={0.18} />
                </RoundedBox>
                {/* Key shaft blade */}
                <mesh position={[0, -0.032, 0]} castShadow>
                    <boxGeometry args={[0.0068, 0.036, 0.0022]} />
                    <meshPhysicalMaterial color={k.color} metalness={0.92} roughness={0.2} />
                </mesh>
            </group>
        ))}
    </group>
);

interface DrawerAssemblyProps {
    yPos: number;
    tierHeight: number;
    cabinetWidth: number;
    cabinetDepth: number;
    doorHex: string;
    hasLock: boolean;
    tiltProgress: number;
    explodeProgress: number;
    xrayMode: boolean;
    tierIndex: number;
    shelvesCount: number;
    bumpTexture: THREE.CanvasTexture | null;
}

const DrawerAssembly: React.FC<DrawerAssemblyProps> = ({
    yPos,
    tierHeight,
    cabinetWidth,
    cabinetDepth,
    doorHex,
    hasLock,
    tiltProgress,
    explodeProgress,
    xrayMode,
    tierIndex,
    shelvesCount,
    bumpTexture,
}) => {
    const groupRef = useRef<THREE.Group>(null);
    const pivotRef = useRef<THREE.Group>(null);

    const doorWidth = cabinetWidth - 0.044;
    const doorHeight = tierHeight - 0.018;
    const trayDepth = cabinetDepth - 0.028;

    const targetExplodeZ = explodeProgress * (0.48 + (shelvesCount - 1 - tierIndex) * 0.11);
    // Max mechanical stroke = 42 deg (0.733 rad); mild 16 deg inspection lean during explode
    const targetTiltX =
        tiltProgress > 0.01 ? tiltProgress * 0.733 : explodeProgress * 0.28;

    useFrame((_, delta) => {
        const dt = Math.min(0.05, delta);
        const lerpAlpha = 1 - Math.pow(0.0008, dt);

        if (groupRef.current) {
            groupRef.current.position.z = THREE.MathUtils.lerp(
                groupRef.current.position.z,
                targetExplodeZ,
                lerpAlpha
            );
        }

        if (pivotRef.current) {
            pivotRef.current.rotation.x = THREE.MathUtils.lerp(
                pivotRef.current.rotation.x,
                targetTiltX,
                lerpAlpha
            );
        }
    });

    const doorOpacity = xrayMode ? 0.32 : 1;
    const showShoes = tiltProgress > 0.04 || explodeProgress > 0.08 || xrayMode;

    // Slightly brighten ultra-dark charcoal doors in linear space so studio softboxes reveal crisp bevels
    const studioDoorColor = useMemo(() => {
        const c = new THREE.Color(doorHex);
        const hsl = { h: 0, s: 0, l: 0 };
        c.getHSL(hsl);
        if (hsl.l < 0.28) {
            c.setHSL(hsl.h, hsl.s, Math.min(0.32, hsl.l + 0.05));
        }
        return c;
    }, [doorHex]);

    return (
        <group position={[0, yPos, 0]}>
            {/* Dashed CAD Exploded Axis Lines & Machined Steel Pivot Washers */}
            {explodeProgress > 0.05 && (
                <group>
                    {[-doorWidth / 2 - 0.008, doorWidth / 2 + 0.008].map((xSide, sideIdx) => (
                        <React.Fragment key={sideIdx}>
                            <Line
                                points={[
                                    [xSide, -doorHeight / 2 + 0.03, cabinetDepth / 2 - 0.02],
                                    [xSide, -doorHeight / 2 + 0.03, targetExplodeZ + cabinetDepth / 2],
                                ]}
                                color="#2B465F"
                                lineWidth={1.3}
                                dashed
                                dashSize={0.03}
                                gapSize={0.024}
                            />
                            <mesh
                                position={[
                                    xSide,
                                    -doorHeight / 2 + 0.03,
                                    targetExplodeZ * 0.52 + cabinetDepth / 2,
                                ]}
                                rotation={[0, 0, Math.PI / 2]}
                            >
                                <torusGeometry args={[0.015, 0.0042, 14, 24]} />
                                <meshPhysicalMaterial
                                    color="#D8E2EC"
                                    metalness={0.94}
                                    roughness={0.16}
                                />
                            </mesh>
                        </React.Fragment>
                    ))}
                </group>
            )}

            <group ref={groupRef}>
                <group
                    ref={pivotRef}
                    position={[0, -doorHeight / 2 + 0.018, cabinetDepth / 2 - 0.01]}
                >
                    {/* Main Folded Powder-Coated Steel Door with Rounded Chamfers */}
                    <RoundedBox
                        args={[doorWidth, doorHeight - 0.024, 0.016]}
                        radius={0.0055}
                        smoothness={3}
                        position={[0, (doorHeight - 0.024) / 2 - 0.018, 0]}
                        castShadow
                        receiveShadow
                    >
                        <meshPhysicalMaterial
                            color={studioDoorColor}
                            roughness={0.44}
                            metalness={0.28}
                            clearcoat={0.24}
                            clearcoatRoughness={0.40}
                            bumpMap={bumpTexture ?? undefined}
                            bumpScale={0.0016}
                            transparent={xrayMode}
                            opacity={doorOpacity}
                        />
                    </RoundedBox>

                    {/* Recessed Top Finger-Pull Channel + Angled Folded Handle Lip */}
                    <mesh
                        position={[0, doorHeight - 0.032, -0.005]}
                        rotation={[0.35, 0, 0]}
                        castShadow
                    >
                        <boxGeometry args={[doorWidth - 0.006, 0.026, 0.012]} />
                        <meshPhysicalMaterial
                            color={studioDoorColor}
                            roughness={0.48}
                            metalness={0.32}
                            transparent={xrayMode}
                            opacity={doorOpacity}
                        />
                    </mesh>
                    {/* Subtle shadow recess strip below top rail */}
                    <mesh position={[0, doorHeight - 0.021, 0.004]}>
                        <boxGeometry args={[doorWidth - 0.014, 0.005, 0.004]} />
                        <meshStandardMaterial color="#0E1726" roughness={0.85} />
                    </mesh>

                    {/* Dual Signature Laser-Cut >X< Louver Vents with Chamfered Depth */}
                    {[-doorWidth * 0.24, doorWidth * 0.24].map((xCenter, vIdx) => (
                        <group key={vIdx} position={[xCenter, doorHeight * 0.42, 0.0085]}>
                            {/* Inner recessed dark cavity slots */}
                            <mesh rotation={[0, 0, 0.48]}>
                                <boxGeometry args={[0.074, 0.0068, 0.003]} />
                                <meshStandardMaterial color="#0A1220" roughness={0.9} />
                            </mesh>
                            <mesh rotation={[0, 0, -0.48]}>
                                <boxGeometry args={[0.074, 0.0068, 0.003]} />
                                <meshStandardMaterial color="#0A1220" roughness={0.9} />
                            </mesh>
                            {[-0.044, 0.044].map((xBar, bIdx) => (
                                <React.Fragment key={bIdx}>
                                    <mesh position={[xBar, 0.017, 0]}>
                                        <boxGeometry args={[0.032, 0.0056, 0.003]} />
                                        <meshStandardMaterial color="#0A1220" roughness={0.9} />
                                    </mesh>
                                    <mesh position={[xBar, -0.017, 0]}>
                                        <boxGeometry args={[0.032, 0.0056, 0.003]} />
                                        <meshStandardMaterial color="#0A1220" roughness={0.9} />
                                    </mesh>
                                </React.Fragment>
                            ))}
                        </group>
                    ))}

                    {/* Interior Folded Steel Tilt-Out Bucket (Bottom, Rear Divider, Left/Right Gussets) */}
                    <RoundedBox
                        args={[doorWidth - 0.018, 0.012, trayDepth]}
                        radius={0.003}
                        smoothness={2}
                        position={[0, 0.002, -trayDepth * 0.48]}
                        castShadow
                        receiveShadow
                    >
                        <meshPhysicalMaterial
                            color="#2B3646"
                            roughness={0.48}
                            metalness={0.38}
                            transparent={xrayMode}
                            opacity={xrayMode ? 0.30 : 1}
                        />
                    </RoundedBox>
                    {/* Back retention lip */}
                    <mesh
                        position={[0, doorHeight * 0.14, -trayDepth * 0.94]}
                        castShadow
                    >
                        <boxGeometry args={[doorWidth - 0.022, doorHeight * 0.28, 0.009]} />
                        <meshPhysicalMaterial
                            color="#334154"
                            roughness={0.5}
                            metalness={0.35}
                            transparent={xrayMode}
                            opacity={xrayMode ? 0.28 : 1}
                        />
                    </mesh>
                    {[-1, 1].map((side) => (
                        <group key={side}>
                            <mesh
                                position={[
                                    side * (doorWidth / 2 - 0.012),
                                    doorHeight * 0.33,
                                    -trayDepth * 0.46,
                                ]}
                                castShadow
                            >
                                <boxGeometry args={[0.009, doorHeight * 0.66, trayDepth * 0.92]} />
                                <meshPhysicalMaterial
                                    color="#313E50"
                                    roughness={0.48}
                                    metalness={0.36}
                                    transparent={xrayMode}
                                    opacity={xrayMode ? 0.28 : 1}
                                />
                            </mesh>
                            {/* Machined steel pivot pin at bottom-outer corner */}
                            <mesh
                                position={[side * (doorWidth / 2 - 0.004), 0.01, -0.01]}
                                rotation={[0, 0, Math.PI / 2]}
                            >
                                <cylinderGeometry args={[0.007, 0.007, 0.012, 16]} />
                                <meshPhysicalMaterial
                                    color="#D8E2EC"
                                    metalness={0.94}
                                    roughness={0.18}
                                />
                            </mesh>
                        </group>
                    ))}

                    {/* Sculpted Multi-Part Footwear Pairs Inside Open Drawers */}
                    {showShoes && (
                        <>
                            <SculptedShoePair
                                position={[-0.195, doorHeight * 0.36, -trayDepth * 0.48]}
                                upperColor="#8B5330"
                                accentColor="#5D341A"
                            />
                            <SculptedShoePair
                                position={[0, doorHeight * 0.36, -trayDepth * 0.48]}
                                upperColor="#1E3B68"
                                accentColor="#112445"
                            />
                            <SculptedShoePair
                                position={[0.195, doorHeight * 0.36, -trayDepth * 0.48]}
                                upperColor="#B6C0CC"
                                accentColor="#7C8A9B"
                            />
                        </>
                    )}

                    {/* High-Detail Chrome Cam Lock & Twin Keys */}
                    {hasLock && (
                        <ChromeCamLockAssembly
                            position={[0, doorHeight - 0.068, 0.011]}
                        />
                    )}
                </group>
            </group>
        </group>
    );
};

interface AirflowStreamsProps {
    cabinetHeight: number;
    cabinetWidth: number;
    cabinetDepth: number;
    paused: boolean;
}

const AirflowStreams: React.FC<AirflowStreamsProps> = ({
    cabinetHeight,
    cabinetWidth,
    paused,
}) => {
    const groupRef = useRef<THREE.Group>(null);

    const curves = useMemo(() => {
        const coolIntake: [number, number, number][][] = [
            [
                [-0.78, -cabinetHeight * 0.25, 0.44],
                [-0.32, -cabinetHeight * 0.18, 0.24],
                [0, -cabinetHeight * 0.08, 0.04],
                [cabinetWidth * 0.62, 0.06, -0.02],
                [0.86, 0.22, -0.08],
            ],
            [
                [-0.72, 0.08, 0.42],
                [-0.25, 0.14, 0.22],
                [0.06, 0.2, 0.02],
                [cabinetWidth * 0.6, 0.28, -0.04],
                [0.88, 0.36, -0.12],
            ],
        ];

        const warmExhaust: [number, number, number][][] = [
            [
                [0.05, -cabinetHeight * 0.3, 0.0],
                [-0.18, -cabinetHeight * 0.05, 0.08],
                [-0.58, 0.22, 0.18],
                [-0.86, 0.44, 0.28],
            ],
            [
                [-0.08, 0.05, 0.02],
                [0.2, 0.28, 0.06],
                [0.54, cabinetHeight * 0.42, 0.14],
                [0.78, cabinetHeight * 0.56, 0.2],
            ],
        ];

        const sampleCurve = (pts: [number, number, number][]) => {
            const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
            return c.getPoints(40).map((v) => [v.x, v.y, v.z] as [number, number, number]);
        };

        return {
            cool: coolIntake.map(sampleCurve),
            warm: warmExhaust.map(sampleCurve),
        };
    }, [cabinetHeight, cabinetWidth]);

    useFrame((state) => {
        if (paused || !groupRef.current) return;
        groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.018;
    });

    return (
        <group ref={groupRef}>
            {curves.cool.map((pts, i) => (
                <Line
                    key={`cool-${i}`}
                    points={pts}
                    color="#2B465F"
                    lineWidth={2.4}
                    dashed
                    dashSize={0.07}
                    gapSize={0.04}
                />
            ))}
            {curves.warm.map((pts, i) => (
                <Line
                    key={`warm-${i}`}
                    points={pts}
                    color="#A85428"
                    lineWidth={2.4}
                    dashed
                    dashSize={0.07}
                    gapSize={0.04}
                />
            ))}
        </group>
    );
};

/**
 * Minimalist Indian Apartment Entryway Architectural Stage (rendered in Home Fit mode)
 * Shows wall-mounted 100 mm floor clearance for mopping, true-to-scale corridor width,
 * clear walking passage, and optional translucent comparison vs a bulky 360 mm wood cabinet.
 */
const EntrywayCorridorStage: React.FC<{
    cabinetHeight: number;
    cabinetWidth: number;
    cabinetDepth: number;
    corridorWidthMm: number;
    tiltProgress: number;
    compareBulkyRack: boolean;
    scale: number;
}> = ({
    cabinetHeight,
    cabinetWidth,
    cabinetDepth,
    corridorWidthMm,
    tiltProgress,
    compareBulkyRack,
    scale,
}) => {
    const floorClearance = 100 * scale; // Authentic 100 mm wall-mounted mop gap
    const floorY = -cabinetHeight / 2 - floorClearance;
    const wallZ = -cabinetDepth / 2 - 0.008;
    const corridorSpanZ = corridorWidthMm * scale;
    const wallW = Math.max(2.6, cabinetWidth * 3.1);
    const wallH = Math.max(2.6, cabinetHeight + floorClearance + 0.72);
    const bulkyDepth = 360 * scale;
    const activeRackFrontZ =
        -cabinetDepth / 2 + cabinetDepth + tiltProgress * (212 * scale);
    const clearStartZ = activeRackFrontZ + 0.015;
    const clearEndZ = wallZ + corridorSpanZ;
    const clearSpanZ = Math.max(0.12, clearEndZ - clearStartZ);

    return (
        <group>
            {/* Minimalist Warm Limewash Entryway Wall */}
            <mesh
                position={[0, floorY + wallH / 2, wallZ - 0.025]}
                receiveShadow
            >
                <boxGeometry args={[wallW, wallH, 0.04]} />
                <meshStandardMaterial color="#EDE9E0" roughness={0.92} metalness={0.02} />
            </mesh>

            {/* Architectural Skirting Plinth along floor line */}
            <mesh position={[0, floorY + 0.055, wallZ + 0.004]} receiveShadow>
                <boxGeometry args={[wallW, 0.11, 0.012]} />
                <meshStandardMaterial color="#DFD9CC" roughness={0.86} />
            </mesh>

            {/* Architectural Entryway Stone Floor */}
            <mesh
                position={[0, floorY - 0.006, wallZ + corridorSpanZ / 2]}
                receiveShadow
            >
                <boxGeometry args={[wallW, 0.012, corridorSpanZ + 0.12]} />
                <meshStandardMaterial color="#F2EFE8" roughness={0.85} />
            </mesh>

            {/* Subtle Architectural Floor Tile Joint Lines */}
            {[-0.85, -0.28, 0.28, 0.85].map((xLine, i) => (
                <Line
                    key={i}
                    points={[
                        [xLine, floorY + 0.002, wallZ],
                        [xLine, floorY + 0.002, clearEndZ],
                    ]}
                    color="#DDD7CA"
                    lineWidth={0.9}
                />
            ))}

            {/* Highlighted Clear Walkable Passage Plane on Corridor Floor */}
            <mesh
                position={[0, floorY + 0.003, clearStartZ + clearSpanZ / 2]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[wallW * 0.86, clearSpanZ]} />
                <meshBasicMaterial color="#2B465F" transparent opacity={0.11} />
            </mesh>

            {/* Opposite Corridor Boundary Line */}
            <Line
                points={[
                    [-wallW * 0.45, floorY + 0.006, clearEndZ],
                    [wallW * 0.45, floorY + 0.006, clearEndZ],
                ]}
                color="#1F3549"
                lineWidth={1.8}
                dashed
                dashSize={0.07}
                gapSize={0.045}
            />

            {/* Walkway Measurement Ruler across floor */}
            <Line
                points={[
                    [-cabinetWidth * 0.56, floorY + 0.008, clearStartZ],
                    [-cabinetWidth * 0.56, floorY + 0.008, clearEndZ],
                ]}
                color="#1F3549"
                lineWidth={1.6}
            />

            {/* 100 mm Floor Mop-Clearance Indicator Bracket under left bottom edge */}
            <Line
                points={[
                    [-cabinetWidth / 2 - 0.09, floorY, cabinetDepth / 2],
                    [-cabinetWidth / 2 - 0.09, -cabinetHeight / 2, cabinetDepth / 2],
                ]}
                color="#A85428"
                lineWidth={1.6}
            />

            {/* Optional Translucent 360 mm Bulky Conventional Wood Cabinet Footprint Comparison */}
            {compareBulkyRack && (
                <group>
                    {/* Translucent extra protrusion volume (+208 mm past Metal Magic front!) */}
                    <mesh
                        position={[
                            0,
                            floorY + (cabinetHeight + floorClearance) / 2,
                            wallZ + bulkyDepth / 2,
                        ]}
                    >
                        <boxGeometry
                            args={[
                                cabinetWidth + 0.04,
                                cabinetHeight + floorClearance,
                                bulkyDepth,
                            ]}
                        />
                        <meshStandardMaterial
                            color="#A85428"
                            transparent
                            opacity={0.09}
                            depthWrite={false}
                        />
                    </mesh>
                    {/* Crisp Wireframe Outline of 360 mm Conventional Wood Cabinet */}
                    <Line
                        points={[
                            [-cabinetWidth / 2 - 0.02, floorY + 0.006, wallZ + cabinetDepth],
                            [-cabinetWidth / 2 - 0.02, floorY + 0.006, wallZ + bulkyDepth],
                            [cabinetWidth / 2 + 0.02, floorY + 0.006, wallZ + bulkyDepth],
                            [cabinetWidth / 2 + 0.02, floorY + 0.006, wallZ + cabinetDepth],
                        ]}
                        color="#A85428"
                        lineWidth={1.8}
                        dashed
                        dashSize={0.045}
                        gapSize={0.03}
                    />
                    <Line
                        points={[
                            [cabinetWidth / 2 + 0.02, floorY + 0.006, wallZ + bulkyDepth],
                            [
                                cabinetWidth / 2 + 0.02,
                                floorY + cabinetHeight + floorClearance,
                                wallZ + bulkyDepth,
                            ],
                            [
                                -cabinetWidth / 2 - 0.02,
                                floorY + cabinetHeight + floorClearance,
                                wallZ + bulkyDepth,
                            ],
                            [-cabinetWidth / 2 - 0.02, floorY + 0.006, wallZ + bulkyDepth],
                        ]}
                        color="#A85428"
                        lineWidth={1.2}
                        dashed
                        dashSize={0.05}
                        gapSize={0.04}
                    />
                    {/* Reclaimed 208 mm Floor Ruler */}
                    <Line
                        points={[
                            [cabinetWidth / 2 + 0.12, floorY + 0.008, wallZ + cabinetDepth],
                            [cabinetWidth / 2 + 0.12, floorY + 0.008, wallZ + bulkyDepth],
                        ]}
                        color="#A85428"
                        lineWidth={2.0}
                    />
                </group>
            )}
        </group>
    );
};

const ShoeRackScene: React.FC<
    ThreeRackCanvasProps & {
        controlsRef: React.MutableRefObject<React.ComponentRef<typeof OrbitControls> | null>;
        overlayNodesRef: React.MutableRefObject<
            Partial<Record<OverlayAnchorKey, HTMLDivElement | null>>
        >;
    }
> = ({
    studioMode,
    shelvesCount,
    lockCount,
    heightMm,
    widthMm,
    depthMm,
    frameHex,
    doorHex,
    tiltProgress,
    explodeProgress,
    showDimensions,
    airflowXray,
    materialXray,
    corridorWidthMm,
    compareBulkyRack,
    paused,
    controlsRef,
    overlayNodesRef,
}) => {
    const bumpTexture = usePowderCoatBumpTexture();
    const rackGroupRef = useRef<THREE.Group>(null);
    const backplateRef = useRef<THREE.Group>(null);
    const leftSideRef = useRef<THREE.Group>(null);
    const rightSideRef = useRef<THREE.Group>(null);
    const linkageBarsRef = useRef<THREE.Group>(null);
    const { camera, size } = useThree();
    const projVec = useMemo(() => new THREE.Vector3(), []);

    const scale = 1 / 600;
    const cabinetHeight = heightMm * scale;
    const cabinetWidth = widthMm * scale;
    const cabinetDepth = depthMm * scale;
    const wallThickness = 0.022;
    const tierHeight = (cabinetHeight - wallThickness * 2) / shelvesCount;

    const xrayMode = airflowXray || materialXray;
    const frameOpacity = xrayMode ? 0.28 : 1;
    const floorClearance = 100 * scale;
    const floorY = -cabinetHeight / 2 - floorClearance;
    const corridorSpanZ = corridorWidthMm * scale;
    const bulkyDepth = 360 * scale;
    const activeOpenDepth = cabinetDepth + tiltProgress * (212 * scale);

    // Smoothly animate exploded rear backplate, side walls & synchronized steel linkage bars
    useFrame((_, delta) => {
        const dt = Math.min(0.05, delta);
        const lerpAlpha = 1 - Math.pow(0.0008, dt);

        if (backplateRef.current) {
            backplateRef.current.position.z = THREE.MathUtils.lerp(
                backplateRef.current.position.z,
                -explodeProgress * 0.22,
                lerpAlpha
            );
        }
        if (leftSideRef.current) {
            leftSideRef.current.position.x = THREE.MathUtils.lerp(
                leftSideRef.current.position.x,
                -(cabinetWidth / 2 - wallThickness / 2) - explodeProgress * 0.11,
                lerpAlpha
            );
        }
        if (rightSideRef.current) {
            rightSideRef.current.position.x = THREE.MathUtils.lerp(
                rightSideRef.current.position.x,
                cabinetWidth / 2 - wallThickness / 2 + explodeProgress * 0.11,
                lerpAlpha
            );
        }
        if (linkageBarsRef.current) {
            const targetLinkY = Math.sin(tiltProgress * 0.733) * 0.036;
            linkageBarsRef.current.position.y = THREE.MathUtils.lerp(
                linkageBarsRef.current.position.y,
                targetLinkY,
                lerpAlpha
            );
        }

        // Project 3D rack-local anchors into exact viewport pixels every frame
        const rack = rackGroupRef.current;
        if (!rack) return;
        rack.updateWorldMatrix(true, false);
        const nodes = overlayNodesRef.current;
        (Object.keys(overlayAnchors) as OverlayAnchorKey[]).forEach((key) => {
            const el = nodes[key];
            if (!el) return;
            const [lx, ly, lz] = overlayAnchors[key];
            projVec.set(lx, ly, lz).applyMatrix4(rack.matrixWorld).project(camera);
            const rawX = (projVec.x * 0.5 + 0.5) * size.width;
            const rawY = (-projVec.y * 0.5 + 0.5) * size.height;
            const isBadge = !['lock', 'chassis', 'louvers', 'pivot'].includes(key);
            const halfW = isBadge ? Math.min(size.width * 0.44, el.offsetWidth / 2 + 10) : 14;
            const halfH = isBadge ? el.offsetHeight / 2 + 8 : 14;
            const x = isBadge ? THREE.MathUtils.clamp(rawX, halfW, Math.max(halfW, size.width - halfW)) : rawX;
            const y = isBadge ? THREE.MathUtils.clamp(rawY, halfH, Math.max(halfH, size.height - halfH)) : rawY;
            const inFront = projVec.z >= -1 && projVec.z <= 1;
            el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
            el.style.opacity = inFront ? '1' : '0';
        });
    });

    // Local 3D world-space coordinates for all mode-specific badges & hotspots
    const overlayAnchors = useMemo<Record<OverlayAnchorKey, [number, number, number]>>(
        () => ({
            'dim-h': [-cabinetWidth / 2 - 0.45, 0.02, cabinetDepth / 2],
            'dim-w': [0, cabinetHeight / 2 + 0.22, 0],
            'dim-d': [cabinetWidth / 2 + 0.24, -cabinetHeight / 2 - 0.14, 0.04],
            lock: [
                0.08,
                cabinetHeight / 2 - wallThickness - tierHeight * 0.22,
                cabinetDepth / 2 + explodeProgress * 0.48 + 0.04,
            ],
            chassis: [cabinetWidth / 2 + 0.03 + explodeProgress * 0.11, cabinetHeight * 0.24, -0.02],
            louvers: [
                -cabinetWidth * 0.26,
                -tierHeight * 0.1,
                cabinetDepth / 2 + explodeProgress * 0.42 + 0.04,
            ],
            pivot: [
                cabinetWidth / 2 + 0.02,
                -cabinetHeight / 2 + tierHeight * 0.55,
                cabinetDepth / 2 - 0.01,
            ],
            // Construction mode CAD labels (positioned cleanly outside dark drawer louvers)
            'part-anchors': [
                -cabinetWidth * 0.38,
                cabinetHeight * 0.54,
                -cabinetDepth / 2 - explodeProgress * 0.22,
            ],
            'part-shell': [
                cabinetWidth / 2 + 0.36 + explodeProgress * 0.11,
                cabinetHeight * 0.34,
                0,
            ],
            'part-linkage': [
                cabinetWidth / 2 + 0.30 + explodeProgress * 0.05,
                -cabinetHeight * 0.04,
                cabinetDepth * 0.25,
            ],
            'part-tray': [
                -cabinetWidth * 0.44,
                -cabinetHeight * 0.36,
                cabinetDepth / 2 + explodeProgress * 0.56 + 0.06,
            ],
            // Compartments live dynamic depth projection label
            'comp-proj': [
                cabinetWidth / 2 + 0.24,
                -cabinetHeight / 2 - 0.11,
                -cabinetDepth / 2 + activeOpenDepth * 0.55,
            ],
            // Materials close-up callout (mid-right along powder-coated side panel, well below top camera bar)
            'mat-coat': [cabinetWidth * 0.56, cabinetHeight * 0.12, cabinetDepth * 0.22],
            // Home Fit architectural corridor labels (separated into clean negative space)
            'fit-walkway': [
                -cabinetWidth * 0.68,
                floorY + 0.04,
                -cabinetDepth / 2 + activeOpenDepth + (corridorSpanZ - activeOpenDepth) * 0.64,
            ],
            'fit-mop': [-cabinetWidth / 2 - 0.36, floorY + floorClearance * 0.62, cabinetDepth / 2],
            'fit-reclaimed': [
                cabinetWidth / 2 + 0.40,
                floorY + 0.12,
                -cabinetDepth / 2 + (cabinetDepth + bulkyDepth) * 0.62,
            ],
        }),
        [
            activeOpenDepth,
            bulkyDepth,
            cabinetDepth,
            cabinetHeight,
            cabinetWidth,
            corridorSpanZ,
            explodeProgress,
            floorClearance,
            floorY,
            tierHeight,
            wallThickness,
        ]
    );

    return (
        <>
            {/* Procedural Studio Softbox IBL Environment (Realistic Metallic Sheen, Zero Network Calls!) */}
            <Environment resolution={256} frames={1}>
                {/* Overhead main studio softbox */}
                <Lightformer
                    form="rect"
                    intensity={2.4}
                    position={[0, 5.5, 2.2]}
                    rotation={[Math.PI / 2, 0, 0]}
                    scale={[8, 4, 1]}
                    color="#FFFFFF"
                />
                {/* Left warm-white key lightformer */}
                <Lightformer
                    form="rect"
                    intensity={2.2}
                    position={[-4.5, 2.2, 3.6]}
                    rotation={[0, Math.PI / 3, 0]}
                    scale={[4, 6, 1]}
                    color="#FFF9F2"
                />
                {/* Right crisp sky-blue rim fill lightformer */}
                <Lightformer
                    form="rect"
                    intensity={1.9}
                    position={[5.0, 1.8, 2.4]}
                    rotation={[0, -Math.PI / 2.6, 0]}
                    scale={[4, 6, 1]}
                    color="#E2F2FF"
                />
                {/* Low studio floor bounce card */}
                <Lightformer
                    form="ring"
                    intensity={0.9}
                    position={[0, -4, 1]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    scale={8}
                    color="#F4F8FE"
                />
            </Environment>

            {/* Calibrated 3-Point Studio Lights */}
            <ambientLight intensity={0.42} />
            <directionalLight
                position={[3.4, 5.6, 4.8]}
                intensity={1.55}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
                shadow-bias={-0.0004}
                color="#FFFFFF"
            />
            <directionalLight position={[-3.8, 2.6, 2.2]} intensity={0.62} color="#E6F3FF" />
            <pointLight position={[0.4, 0.8, 2.6]} intensity={0.45} color="#FFF6EA" />

            <group ref={rackGroupRef} position={[0, 0.04, 0]} rotation={[0, -0.36, 0]}>
                {/* Architectural Corridor Context (Home Fit Mode) */}
                {studioMode === 'home_fit' && (
                    <EntrywayCorridorStage
                        cabinetHeight={cabinetHeight}
                        cabinetWidth={cabinetWidth}
                        cabinetDepth={cabinetDepth}
                        corridorWidthMm={corridorWidthMm}
                        tiltProgress={tiltProgress}
                        compareBulkyRack={compareBulkyRack}
                        scale={scale}
                    />
                )}

                {/* Rear Wall Chassis Sheet + 4 Steel Wall-Mount Anchors (explodes gently rearward in Construction) */}
                <group ref={backplateRef}>
                    <RoundedBox
                        args={[cabinetWidth, cabinetHeight, 0.016]}
                        radius={0.005}
                        smoothness={2}
                        position={[0, 0, -cabinetDepth / 2 + 0.008]}
                        castShadow
                        receiveShadow
                    >
                        <meshPhysicalMaterial
                            color={frameHex}
                            roughness={0.40}
                            metalness={0.24}
                            clearcoat={0.28}
                            clearcoatRoughness={0.35}
                            bumpMap={bumpTexture ?? undefined}
                            bumpScale={0.0014}
                            transparent={xrayMode}
                            opacity={frameOpacity}
                        />
                    </RoundedBox>
                    {(explodeProgress > 0.05 || xrayMode) &&
                        [
                            [-cabinetWidth * 0.36, cabinetHeight * 0.42],
                            [cabinetWidth * 0.36, cabinetHeight * 0.42],
                            [-cabinetWidth * 0.36, -cabinetHeight * 0.42],
                            [cabinetWidth * 0.36, -cabinetHeight * 0.42],
                        ].map(([x, y], idx) => (
                            <group key={idx} position={[x, y, -cabinetDepth / 2 + 0.018]}>
                                {/* Galvanized expansion anchor washer + stud */}
                                <mesh rotation={[Math.PI / 2, 0, 0]}>
                                    <cylinderGeometry args={[0.016, 0.016, 0.008, 18]} />
                                    <meshPhysicalMaterial
                                        color="#A85428"
                                        metalness={0.68}
                                        roughness={0.28}
                                    />
                                </mesh>
                                <mesh position={[0, 0, -0.024]} rotation={[Math.PI / 2, 0, 0]}>
                                    <cylinderGeometry args={[0.006, 0.006, 0.044, 12]} />
                                    <meshPhysicalMaterial
                                        color="#CBD5E1"
                                        metalness={0.9}
                                        roughness={0.22}
                                    />
                                </mesh>
                            </group>
                        ))}
                </group>

                {/* Rear-to-Chassis Dashed Alignment Lines when exploding backplate */}
                {explodeProgress > 0.05 &&
                    [
                        [-cabinetWidth * 0.36, cabinetHeight * 0.42],
                        [cabinetWidth * 0.36, cabinetHeight * 0.42],
                    ].map(([x, y], idx) => (
                        <Line
                            key={idx}
                            points={[
                                [x, y, -cabinetDepth / 2 - explodeProgress * 0.22],
                                [x, y, -cabinetDepth / 2 + 0.01],
                            ]}
                            color="#A85428"
                            lineWidth={1.2}
                            dashed
                            dashSize={0.025}
                            gapSize={0.02}
                        />
                    ))}

                {/* Left & Right Beveled Folded Side Walls + Authentic Side >X< Exhaust Louvers */}
                {([-1, 1] as const).map((side) => (
                    <group
                        key={side}
                        ref={side === -1 ? leftSideRef : rightSideRef}
                        position={[side * (cabinetWidth / 2 - wallThickness / 2), 0, 0]}
                    >
                        <RoundedBox
                            args={[wallThickness, cabinetHeight, cabinetDepth]}
                            radius={0.006}
                            smoothness={3}
                            castShadow
                            receiveShadow
                        >
                            <meshPhysicalMaterial
                                color={frameHex}
                                roughness={0.40}
                                metalness={0.24}
                                clearcoat={0.28}
                                clearcoatRoughness={0.35}
                                bumpMap={bumpTexture ?? undefined}
                                bumpScale={0.0014}
                                transparent={xrayMode}
                                opacity={frameOpacity}
                            />
                        </RoundedBox>
                        {Array.from({ length: shelvesCount }).map((_, idx) => {
                            const yTier =
                                cabinetHeight / 2 - wallThickness - tierHeight * (idx + 0.5);
                            return (
                                <group
                                    key={idx}
                                    position={[side * (wallThickness / 2 + 0.0012), yTier, 0]}
                                >
                                    <mesh rotation={[0.5, 0, 0]}>
                                        <boxGeometry args={[0.0025, 0.056, 0.006]} />
                                        <meshStandardMaterial color="#162235" roughness={0.9} />
                                    </mesh>
                                    <mesh rotation={[-0.5, 0, 0]}>
                                        <boxGeometry args={[0.0025, 0.056, 0.006]} />
                                        <meshStandardMaterial color="#162235" roughness={0.9} />
                                    </mesh>
                                    <mesh position={[0, 0.036, 0]}>
                                        <boxGeometry args={[0.0025, 0.022, 0.005]} />
                                        <meshStandardMaterial color="#162235" roughness={0.9} />
                                    </mesh>
                                    <mesh position={[0, -0.036, 0]}>
                                        <boxGeometry args={[0.0025, 0.022, 0.005]} />
                                        <meshStandardMaterial color="#162235" roughness={0.9} />
                                    </mesh>
                                </group>
                            );
                        })}
                    </group>
                ))}

                {/* Internal Synchronized Galvanized Steel Linkage Bars (mechanically tie all tilt trays!) */}
                <group ref={linkageBarsRef}>
                    {([-1, 1] as const).map((side) => {
                        const barX =
                            side * (cabinetWidth / 2 - wallThickness - 0.008 + explodeProgress * 0.045);
                        return (
                            <group key={side} position={[barX, 0, cabinetDepth * 0.24]}>
                                <mesh castShadow>
                                    <boxGeometry args={[0.008, cabinetHeight - 0.14, 0.018]} />
                                    <meshPhysicalMaterial
                                        color={explodeProgress > 0.08 ? '#C97D4E' : '#B8C4D0'}
                                        metalness={0.86}
                                        roughness={0.26}
                                    />
                                </mesh>
                                {/* Machined linkage tie-pins at every shelf tier */}
                                {Array.from({ length: shelvesCount }).map((_, idx) => {
                                    const yTier =
                                        cabinetHeight / 2 - wallThickness - tierHeight * (idx + 0.5);
                                    return (
                                        <mesh
                                            key={idx}
                                            position={[0, yTier - tierHeight * 0.24, 0.008]}
                                            rotation={[0, 0, Math.PI / 2]}
                                        >
                                            <cylinderGeometry args={[0.009, 0.009, 0.016, 16]} />
                                            <meshPhysicalMaterial
                                                color="#E2E8F0"
                                                metalness={0.94}
                                                roughness={0.18}
                                            />
                                        </mesh>
                                    );
                                })}
                            </group>
                        );
                    })}
                </group>

                {/* Top & Bottom Beveled Horizontal Chassis Caps */}
                <RoundedBox
                    args={[cabinetWidth, wallThickness, cabinetDepth]}
                    radius={0.006}
                    smoothness={3}
                    position={[0, cabinetHeight / 2 - wallThickness / 2, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshPhysicalMaterial
                        color={frameHex}
                        roughness={0.40}
                        metalness={0.24}
                        clearcoat={0.28}
                        clearcoatRoughness={0.35}
                        bumpMap={bumpTexture ?? undefined}
                        bumpScale={0.0014}
                        transparent={xrayMode}
                        opacity={frameOpacity}
                    />
                </RoundedBox>
                <RoundedBox
                    args={[cabinetWidth, wallThickness, cabinetDepth]}
                    radius={0.006}
                    smoothness={3}
                    position={[0, -cabinetHeight / 2 + wallThickness / 2, 0]}
                    castShadow
                    receiveShadow
                >
                    <meshPhysicalMaterial
                        color={frameHex}
                        roughness={0.40}
                        metalness={0.24}
                        clearcoat={0.28}
                        clearcoatRoughness={0.35}
                        bumpMap={bumpTexture ?? undefined}
                        bumpScale={0.0014}
                        transparent={xrayMode}
                        opacity={frameOpacity}
                    />
                </RoundedBox>

                {/* Signature Metal Magic Brand Plate at Top-Left Corner (matching real cabinet) */}
                <group
                    position={[
                        -cabinetWidth / 2 + 0.056,
                        cabinetHeight / 2 - 0.011,
                        cabinetDepth / 2 + 0.002,
                    ]}
                >
                    <RoundedBox args={[0.056, 0.015, 0.004]} radius={0.002} smoothness={2}>
                        <meshPhysicalMaterial color="#16181A" metalness={0.6} roughness={0.28} />
                    </RoundedBox>
                    <mesh position={[-0.018, 0, 0.0024]}>
                        <circleGeometry args={[0.0045, 16]} />
                        <meshBasicMaterial color="#C97D4E" />
                    </mesh>
                </group>

                {/* Internal Horizontal Structural Divider Rails */}
                {Array.from({ length: Math.max(0, shelvesCount - 1) }).map((_, idx) => {
                    const yRail = cabinetHeight / 2 - wallThickness - tierHeight * (idx + 1);
                    return (
                        <mesh
                            key={idx}
                            position={[0, yRail, -cabinetDepth * 0.25]}
                            receiveShadow
                        >
                            <boxGeometry args={[cabinetWidth - wallThickness * 2, 0.012, cabinetDepth * 0.45]} />
                            <meshPhysicalMaterial
                                color={frameHex}
                                roughness={0.45}
                                metalness={0.28}
                                transparent={xrayMode}
                                opacity={frameOpacity}
                            />
                        </mesh>
                    );
                })}

                {/* Dynamic 2, 3, 4, or 5 Linked Tilt-Out Drawers */}
                {Array.from({ length: shelvesCount }).map((_, idx) => {
                    const yTier = cabinetHeight / 2 - wallThickness - tierHeight * (idx + 0.5);
                    const hasLock = idx === 0 || (lockCount >= 2 && idx === 2);

                    return (
                        <DrawerAssembly
                            key={`${shelvesCount}-${idx}`}
                            yPos={yTier}
                            tierHeight={tierHeight}
                            cabinetWidth={cabinetWidth}
                            cabinetDepth={cabinetDepth}
                            doorHex={doorHex}
                            hasLock={hasLock}
                            tiltProgress={tiltProgress}
                            explodeProgress={explodeProgress}
                            xrayMode={xrayMode}
                            tierIndex={idx}
                            shelvesCount={shelvesCount}
                            bumpTexture={bumpTexture}
                        />
                    );
                })}

                {/* Airflow X-Ray Streams */}
                {airflowXray && (
                    <AirflowStreams
                        cabinetHeight={cabinetHeight}
                        cabinetWidth={cabinetWidth}
                        cabinetDepth={cabinetDepth}
                        paused={paused}
                    />
                )}

                {/* Live Compartment Open-Swing Projection Ruler (Compartments Mode) */}
                {studioMode === 'compartments' && (
                    <group>
                        <Line
                            points={[
                                [cabinetWidth / 2 + 0.06, -cabinetHeight / 2 - 0.06, -cabinetDepth / 2],
                                [
                                    cabinetWidth / 2 + 0.06,
                                    -cabinetHeight / 2 - 0.06,
                                    -cabinetDepth / 2 + activeOpenDepth,
                                ],
                            ]}
                            color="#A85428"
                            lineWidth={2.0}
                        />
                        <Line
                            points={[
                                [cabinetWidth / 2 + 0.02, -cabinetHeight / 2 - 0.06, -cabinetDepth / 2 + activeOpenDepth],
                                [cabinetWidth / 2 + 0.10, -cabinetHeight / 2 - 0.06, -cabinetDepth / 2 + activeOpenDepth],
                            ]}
                            color="#A85428"
                            lineWidth={1.6}
                        />
                    </group>
                )}

                {/* Gallery Studio Floor Plinth Disc (non-corridor modes) */}
                {studioMode !== 'home_fit' && (
                    <mesh
                        position={[0, -cabinetHeight / 2 - 0.04, 0]}
                        receiveShadow
                    >
                        <cylinderGeometry args={[0.92, 0.96, 0.018, 64]} />
                        <meshStandardMaterial
                            color="#262929"
                            roughness={0.78}
                            metalness={0.18}
                        />
                    </mesh>
                )}

                {/* Precision Architectural Dimension Rulers (H, W, D — Overview Mode) */}
                {studioMode === 'overview' && showDimensions && (
                    <group>
                        {/* Height ruler on clear front-left outer edge with architectural end ticks */}
                        <Line
                            points={[
                                [-cabinetWidth / 2 - 0.14, -cabinetHeight / 2, cabinetDepth / 2],
                                [-cabinetWidth / 2 - 0.14, cabinetHeight / 2, cabinetDepth / 2],
                            ]}
                            color="#D38660"
                            lineWidth={1.5}
                        />
                        <Line
                            points={[
                                [-cabinetWidth / 2 - 0.17, cabinetHeight / 2, cabinetDepth / 2],
                                [-cabinetWidth / 2 - 0.11, cabinetHeight / 2, cabinetDepth / 2],
                            ]}
                            color="#D38660"
                            lineWidth={1.4}
                        />
                        <Line
                            points={[
                                [-cabinetWidth / 2 - 0.17, -cabinetHeight / 2, cabinetDepth / 2],
                                [-cabinetWidth / 2 - 0.11, -cabinetHeight / 2, cabinetDepth / 2],
                            ]}
                            color="#D38660"
                            lineWidth={1.4}
                        />

                        {/* Width ruler centered above top rail */}
                        <Line
                            points={[
                                [-cabinetWidth / 2, cabinetHeight / 2 + 0.10, 0],
                                [cabinetWidth / 2, cabinetHeight / 2 + 0.10, 0],
                            ]}
                            color="#A8AAA7"
                            lineWidth={1.5}
                        />

                        {/* Depth ruler below right floor edge */}
                        <Line
                            points={[
                                [cabinetWidth / 2 + 0.05, -cabinetHeight / 2 - 0.08, -cabinetDepth / 2],
                                [cabinetWidth / 2 + 0.05, -cabinetHeight / 2 - 0.08, cabinetDepth / 2],
                            ]}
                            color="#D38660"
                            lineWidth={1.6}
                        />
                    </group>
                )}
            </group>

            {/* Studio Ground Contact Shadow (hidden in Home Fit where architectural floor casts real shadows) */}
            {studioMode !== 'home_fit' && (
                <ContactShadows
                    position={[0, -cabinetHeight / 2 + 0.02, 0]}
                    opacity={0.32}
                    scale={4.8}
                    blur={2.5}
                    far={2.8}
                    color="#16181A"
                />
            )}

            <OrbitControls
                ref={controlsRef}
                enablePan={false}
                enableDamping
                dampingFactor={0.07}
                minDistance={1.35}
                maxDistance={6.6}
                minPolarAngle={Math.PI * 0.14}
                maxPolarAngle={Math.PI * 0.80}
            />
        </>
    );
};

const CameraFramingRig: React.FC<{
    shelvesCount: number;
    heightMm: number;
    explodeProgress: number;
    cameraView: StudioCameraView;
    zoomDelta: number;
    cameraCommandNonce: number;
    controlsRef: React.MutableRefObject<React.ComponentRef<typeof OrbitControls> | null>;
}> = ({
    shelvesCount,
    heightMm,
    explodeProgress,
    cameraView,
    zoomDelta,
    cameraCommandNonce,
    controlsRef,
}) => {
    const { camera } = useThree();
    const targetPos = useMemo(() => new THREE.Vector3(), []);
    const targetLook = useMemo(() => new THREE.Vector3(), []);
    const activeAnimRef = useRef<boolean>(false);
    const prevKeyRef = useRef<string>('');

    useEffect(() => {
        const explodedBucket = explodeProgress > 0.25 ? 1 : 0;
        const key = `${shelvesCount}-${explodedBucket}-${cameraView}-${zoomDelta.toFixed(2)}-${cameraCommandNonce}`;
        if (prevKeyRef.current !== key) {
            prevKeyRef.current = key;
            const cabinetH = heightMm / 600;
            const baseDist = THREE.MathUtils.clamp(
                2.85 + shelvesCount * 0.44 + (explodedBucket ? 0.56 : 0) + zoomDelta,
                1.55,
                5.9
            );

            if (cameraView === 'front') {
                targetPos.set(0, 0.04, baseDist * 1.04);
                targetLook.set(0, 0.02, 0);
            } else if (cameraView === 'side') {
                targetPos.set(baseDist * 1.04, 0.04, 0.14);
                targetLook.set(0, 0.02, 0);
            } else if (cameraView === 'macro') {
                // Editorial macro close-up framing upper corner bevel, cam lock & side X-louvers cleanly
                const macroDist = THREE.MathUtils.clamp(1.94 + zoomDelta * 0.45, 1.45, 2.95);
                targetPos.set(macroDist * 0.58, cabinetH * 0.30, macroDist * 0.86);
                targetLook.set(0.06, cabinetH * 0.20, 0.04);
            } else if (cameraView === 'corridor') {
                // Architectural entryway 3/4 framing wall-mounted cabinet, 100 mm floor gap & corridor walkway
                const corrDist = THREE.MathUtils.clamp(3.22 + shelvesCount * 0.38 + zoomDelta, 2.2, 5.8);
                targetPos.set(corrDist * 0.66, 0.52, corrDist * 0.84);
                targetLook.set(0, -0.14, 0.30);
            } else {
                // Architectural 3/4 perspective
                targetPos.set(baseDist * 0.44, 0.34, baseDist * 0.90);
                targetLook.set(0, 0.02, 0);
            }
            activeAnimRef.current = true;
        }
    }, [cameraCommandNonce, cameraView, explodeProgress, heightMm, shelvesCount, targetLook, targetPos, zoomDelta]);

    // Cancel programmatic camera transition as soon as user starts dragging
    useEffect(() => {
        const ctrl = controlsRef.current;
        if (!ctrl) return;
        const onStart = () => {
            activeAnimRef.current = false;
        };
        ctrl.addEventListener('start', onStart);
        return () => {
            ctrl.removeEventListener('start', onStart);
        };
    }, [controlsRef]);

    useFrame((_, delta) => {
        if (!activeAnimRef.current) return;
        const alpha = Math.min(1, delta * 6.2);
        camera.position.lerp(targetPos, alpha);
        if (controlsRef.current) {
            controlsRef.current.target.lerp(targetLook, alpha);
            controlsRef.current.update();
        } else {
            camera.lookAt(targetLook);
        }
        if (camera.position.distanceTo(targetPos) < 0.015) {
            camera.position.copy(targetPos);
            if (controlsRef.current) {
                controlsRef.current.target.copy(targetLook);
                controlsRef.current.update();
            } else {
                camera.lookAt(targetLook);
            }
            activeAnimRef.current = false;
        }
    });

    return null;
};

export const ThreeRackCanvas: React.FC<ThreeRackCanvasProps> = (props) => {
    const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
    const overlayNodesRef = useRef<
        Partial<Record<OverlayAnchorKey, HTMLDivElement | null>>
    >({});
    const camDist = 2.85 + props.shelvesCount * 0.44;
    const formatDim = (mm: number) =>
        props.dimensionUnit === 'mm' ? `${mm} mm` : `${(mm / 25.4).toFixed(1)} in`;

    const bindOverlayRef = (key: OverlayAnchorKey) => (el: HTMLDivElement | null) => {
        overlayNodesRef.current[key] = el;
    };

    const activeProjectionMm = Math.round(props.depthMm + props.tiltProgress * 212);
    const clearWalkwayMm = Math.max(0, props.corridorWidthMm - activeProjectionMm);

    return (
        <div className="relative w-full h-full">
            <Canvas
                frameloop={props.inViewport === false ? 'demand' : 'always'}
                shadows
                dpr={[1, 2]}
                camera={{ position: [camDist * 0.44, 0.32, camDist * 0.90], fov: 36 }}
                style={{ width: '100%', height: '100%', display: 'block' }}
                gl={{
                    antialias: true,
                    powerPreference: 'high-performance',
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.22,
                }}
                className="w-full h-full touch-pan-y"
            >
                <color
                    attach="background"
                    args={[props.studioMode === 'home_fit' ? '#F3F0E9' : '#202222']}
                />
                <CameraFramingRig
                    shelvesCount={props.shelvesCount}
                    heightMm={props.heightMm}
                    explodeProgress={props.explodeProgress}
                    cameraView={props.cameraView}
                    zoomDelta={props.zoomDelta}
                    cameraCommandNonce={props.cameraCommandNonce}
                    controlsRef={controlsRef}
                />
                <ShoeRackScene
                    {...props}
                    controlsRef={controlsRef}
                    overlayNodesRef={overlayNodesRef}
                />
            </Canvas>

            {/* 60fps World-Space Projected Badges & Interactive Hotspots */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
                {/* Overview Mode: H / W / D Architectural Dimensions + Clickable Hotspots */}
                {props.studioMode === 'overview' && props.showDimensions && (
                    <>
                        <div
                            ref={bindOverlayRef('dim-h')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform transition-opacity duration-150"
                        >
                            <div className="px-2.5 py-1 rounded-sm bg-[#16181A] text-[#F7F5F0] font-mono-tech text-[11px] font-medium tracking-[0.04em] whitespace-nowrap shadow-sm border border-white/10">
                                H: {formatDim(props.heightMm)}
                            </div>
                        </div>
                        <div
                            ref={bindOverlayRef('dim-w')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform transition-opacity duration-150"
                        >
                            <div className="px-2.5 py-1 rounded-sm bg-[#1F3549] text-[#F7F5F0] font-mono-tech text-[11px] font-medium tracking-[0.04em] whitespace-nowrap shadow-sm border border-white/10">
                                W: {formatDim(props.widthMm)}
                            </div>
                        </div>
                        <div
                            ref={bindOverlayRef('dim-d')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform transition-opacity duration-150"
                        >
                            <div className="px-2.5 py-1 rounded-sm bg-[#A85428] text-white font-mono-tech text-[11px] font-medium tracking-[0.04em] whitespace-nowrap shadow-sm">
                                D: {formatDim(props.depthMm)}
                            </div>
                        </div>
                    </>
                )}

                {props.studioMode === 'overview' &&
                    props.showHotspots &&
                    STUDIO_HOTSPOTS_META.map((spot) => {
                        const active = props.activeHotspotId === spot.id;
                        return (
                            <div
                                key={spot.id}
                                ref={bindOverlayRef(spot.id)}
                                className="absolute top-0 left-0 opacity-0 will-change-transform transition-opacity duration-150"
                            >
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        props.onSelectHotspot(spot.id);
                                    }}
                                    aria-label={`Inspect 3D feature: ${spot.label}`}
                                    aria-pressed={active}
                                    data-studio-hotspot={spot.id}
                                    className={`pointer-events-auto w-6 h-6 rounded-full font-mono-tech text-[10px] font-semibold flex items-center justify-center border transition-transform duration-150 cursor-pointer shadow-md ${
                                        active
                                            ? 'bg-[#A85428] text-white border-white scale-120'
                                            : 'bg-[#16181A]/90 text-[#F7F5F0] border-white/85 hover:bg-[#A85428] hover:scale-110'
                                    }`}
                                >
                                    {spot.num}
                                </button>
                            </div>
                        );
                    })}

                {/* Construction Mode: Exploded Component Callouts */}
                {props.studioMode === 'construction' && (
                    <>
                        <div
                            ref={bindOverlayRef('part-anchors')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform"
                        >
                            <div className="px-2 py-0.5 rounded-sm bg-[#16181A]/90 text-[#F7F5F0] font-mono-tech text-[10px] uppercase tracking-[0.08em] whitespace-nowrap shadow-xs border border-white/10">
                                4× Wall Anchor Keyholes
                            </div>
                        </div>
                        <div
                            ref={bindOverlayRef('part-shell')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform"
                        >
                            <div className="px-2 py-0.5 rounded-sm bg-white/94 text-[#16181A] font-mono-tech text-[10px] uppercase tracking-[0.08em] whitespace-nowrap shadow-xs border border-[#DCD6CB]">
                                0.8 mm Folded CRCA Shell
                            </div>
                        </div>
                        <div
                            ref={bindOverlayRef('part-linkage')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform"
                        >
                            <div className="px-2 py-0.5 rounded-sm bg-[#A85428] text-white font-mono-tech text-[10px] uppercase tracking-[0.08em] whitespace-nowrap shadow-xs">
                                Synchronized Steel Linkage
                            </div>
                        </div>
                        <div
                            ref={bindOverlayRef('part-tray')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform"
                        >
                            <div className="px-2 py-0.5 rounded-sm bg-[#1F3549] text-white font-mono-tech text-[10px] uppercase tracking-[0.08em] whitespace-nowrap shadow-xs">
                                Folded Steel Tilt Bucket
                            </div>
                        </div>
                    </>
                )}

                {/* Compartments Mode: Live Swing Projection Readout */}
                {props.studioMode === 'compartments' && (
                    <div
                        ref={bindOverlayRef('comp-proj')}
                        className="absolute top-0 left-0 opacity-0 will-change-transform"
                    >
                        <div
                            data-testid="studio-comp-projection"
                            className="px-2.5 py-1 rounded-sm bg-[#A85428] text-white font-mono-tech text-[10.5px] font-medium tracking-[0.04em] whitespace-nowrap shadow-sm"
                        >
                            {props.tiltProgress > 0.02
                                ? `Open: ${formatDim(activeProjectionMm)} (${Math.round(props.tiltProgress * 42)}°)`
                                : `Flush Closed: ${formatDim(props.depthMm)}`}
                        </div>
                    </div>
                )}

                {/* Materials Mode: Macro Surface Callout */}
                {props.studioMode === 'materials' && (
                    <div
                        ref={bindOverlayRef('mat-coat')}
                        className="absolute top-0 left-0 opacity-0 will-change-transform"
                    >
                        <div className="px-2.5 py-1 rounded-sm bg-[#16181A]/92 text-[#F7F5F0] font-mono-tech text-[10px] uppercase tracking-[0.09em] whitespace-nowrap shadow-sm border border-white/12">
                            0.8 mm CRCA · 7-Tank Wash · 200 °C Coat
                        </div>
                    </div>
                )}

                {/* Home Fit Mode: Real Entryway Walkway & Mop-Clearance Telemetry */}
                {props.studioMode === 'home_fit' && (
                    <>
                        <div
                            ref={bindOverlayRef('fit-walkway')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform"
                        >
                            <div
                                data-testid="studio-fit-walkway-badge"
                                className="px-2.5 py-1 rounded-sm bg-[#1F3549] text-[#F7F5F0] font-mono-tech text-[10.5px] font-medium tracking-[0.04em] whitespace-nowrap shadow-sm"
                            >
                                {formatDim(clearWalkwayMm)} Clear Walkway
                            </div>
                        </div>
                        <div
                            ref={bindOverlayRef('fit-mop')}
                            className="absolute top-0 left-0 opacity-0 will-change-transform"
                        >
                            <div className="px-2 py-0.5 rounded-sm bg-white/94 text-[#16181A] font-mono-tech text-[10px] tracking-[0.05em] whitespace-nowrap shadow-xs border border-[#DCD6CB]">
                                100 mm Mop Gap
                            </div>
                        </div>
                        {props.compareBulkyRack && (
                            <div
                                ref={bindOverlayRef('fit-reclaimed')}
                                className="absolute top-0 left-0 opacity-0 will-change-transform"
                            >
                                <div
                                    data-testid="studio-fit-reclaimed-badge"
                                    className="px-2.5 py-1 rounded-sm bg-[#A85428] text-white font-mono-tech text-[10.5px] font-medium tracking-[0.04em] whitespace-nowrap shadow-sm"
                                >
                                    +208 mm Reclaimed vs 360 mm Wood
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ThreeRackCanvas;
