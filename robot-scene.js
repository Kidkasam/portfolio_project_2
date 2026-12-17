import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.querySelector('#robot-canvas');
const hero = document.querySelector('#home');
const aboutEl = document.querySelector('#about');
const stageEl = document.querySelector('#hero-robot-stage');
const loaderLabel = document.querySelector('#robot-loader');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && hero && stageEl) {
    let currentDpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(currentDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0, 0, 11.5);
    camera.lookAt(0, 0, 0);

    // Studio PMREM Environment Map for realistic dark gunmetal softbox reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Clean 2-light directional key + rim rig
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    keyLight.position.set(-4.5, 7.5, 6.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe4e4e7, 1.9);
    rimLight.position.set(6.5, 4.5, -5.5);
    scene.add(rimLight);

    // ----------------------------------------------------------------------
    // Dual-Mode Volumetric Optical Ray Shader + Micro-Dust Motes
    // ----------------------------------------------------------------------
    const beamUniforms = {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
        uColor: { value: new THREE.Color(0xeef5ff) }
    };

    const createVolumetricBeamMaterial = (intensity, edgePower) =>
        new THREE.ShaderMaterial({
            uniforms: {
                uTime: beamUniforms.uTime,
                uOpacity: beamUniforms.uOpacity,
                uColor: beamUniforms.uColor,
                uIntensity: { value: intensity },
                uEdgePower: { value: edgePower }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vNormalView;
                varying vec3 vViewDir;

                void main() {
                    vUv = uv;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    vNormalView = normalize(normalMatrix * normal);
                    vViewDir = normalize(-mvPosition.xyz);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform float uTime;
                uniform float uOpacity;
                uniform vec3 uColor;
                uniform float uIntensity;
                uniform float uEdgePower;

                varying vec2 vUv;
                varying vec3 vNormalView;
                varying vec3 vViewDir;

                void main() {
                    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
                    float radial = pow(ndotv, uEdgePower);

                    float entry = smoothstep(0.0, 0.06, vUv.y);
                    float axial = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.45);
                    float shimmer = 0.90 + 0.10 * sin(vUv.y * 26.0 - uTime * 2.4 + vUv.x * 6.2831);

                    float alpha = radial * entry * axial * shimmer * uIntensity * uOpacity;
                    gl_FragColor = vec4(uColor, alpha);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
        });

    const createSoftGlowTexture = (r, g, b, innerA, midA, outerA) => {
        const c = document.createElement('canvas');
        c.width = 96;
        c.height = 96;
        const ctx = c.getContext('2d');
        const grad = ctx.createRadialGradient(48, 48, 1, 48, 48, 46);
        grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, ${innerA})`);
        grad.addColorStop(0.2, `rgba(${r}, ${g}, ${b}, ${midA})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${outerA})`);
        grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 96, 96);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    };

    const darkGlowTex = createSoftGlowTexture(240, 246, 255, 0.9, 0.34, 0.07);
    const lightGlowTex = createSoftGlowTexture(24, 24, 30, 0.55, 0.2, 0.04);

    const eyeRayGroup = new THREE.Group();
    eyeRayGroup.visible = false;
    scene.add(eyeRayGroup);

    const coreGeo = new THREE.CylinderGeometry(0.011, 0.042, 1, 14, 1, true);
    coreGeo.translate(0, 0.5, 0);
    const coreMat = createVolumetricBeamMaterial(0.44, 3.2);
    eyeRayGroup.add(new THREE.Mesh(coreGeo, coreMat));

    const coneGeo = new THREE.CylinderGeometry(0.052, 0.48, 1, 20, 1, true);
    coneGeo.translate(0, 0.5, 0);
    const coneMat = createVolumetricBeamMaterial(0.14, 2.25);
    eyeRayGroup.add(new THREE.Mesh(coneGeo, coneMat));

    const dustCount = 18;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        const y = Math.random();
        const r = (0.02 + y * 0.22) * Math.random();
        const ang = Math.random() * Math.PI * 2;
        dustPos[i * 3] = Math.cos(ang) * r;
        dustPos[i * 3 + 1] = y;
        dustPos[i * 3 + 2] = Math.sin(ang) * r;
        dustSeeds[i * 3] = y;
        dustSeeds[i * 3 + 1] = r;
        dustSeeds[i * 3 + 2] = ang;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
        map: darkGlowTex,
        color: 0xeef5ff,
        size: 0.042,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    eyeRayGroup.add(new THREE.Points(dustGeo, dustMat));

    const lensMat = new THREE.SpriteMaterial({
        map: darkGlowTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const lensSprite = new THREE.Sprite(lensMat);
    lensSprite.scale.set(0.44, 0.44, 1);
    lensSprite.visible = false;
    scene.add(lensSprite);

    const hitMat = new THREE.SpriteMaterial({
        map: darkGlowTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const hitSprite = new THREE.Sprite(hitMat);
    hitSprite.scale.set(0.85, 0.85, 1);
    hitSprite.visible = false;
    scene.add(hitSprite);

    // Theme synchronization
    let isLightTheme = false;
    const applyThemeMode = () => {
        isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
        const blend = isLightTheme ? THREE.NormalBlending : THREE.AdditiveBlending;

        if (isLightTheme) {
            beamUniforms.uColor.value.setHex(0x18181c);
            coreMat.uniforms.uIntensity.value = 0.32;
            coneMat.uniforms.uIntensity.value = 0.1;
            dustMat.color.setHex(0x27272a);
            dustMat.map = lightGlowTex;
            lensMat.map = lightGlowTex;
            lensMat.color.setHex(0x18181b);
            hitMat.map = lightGlowTex;
            hitMat.color.setHex(0x18181b);
            scene.environmentIntensity = 1.05;
            keyLight.intensity = 1.9;
            rimLight.intensity = 1.5;
        } else {
            beamUniforms.uColor.value.setHex(0xeef5ff);
            coreMat.uniforms.uIntensity.value = 0.44;
            coneMat.uniforms.uIntensity.value = 0.14;
            dustMat.color.setHex(0xeef5ff);
            dustMat.map = darkGlowTex;
            lensMat.map = darkGlowTex;
            lensMat.color.setHex(0xffffff);
            hitMat.map = darkGlowTex;
            hitMat.color.setHex(0xffffff);
            scene.environmentIntensity = 0.72;
            keyLight.intensity = 1.75;
            rimLight.intensity = 1.9;
        }

        [coreMat, coneMat, dustMat, lensMat, hitMat].forEach((m) => {
            m.blending = blend;
            m.needsUpdate = true;
        });

        if (paused) renderer.render(scene, camera);
    };

    const themeObserver = new MutationObserver(applyThemeMode);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // ----------------------------------------------------------------------
    // Cached Hero Stage Metrics (Zero getBoundingClientRect in animate!)
    // ----------------------------------------------------------------------
    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;
    let heroHeight = window.innerHeight;
    let aboutDocTop = window.innerHeight;
    let stageCenterX = viewWidth * 0.72;
    let stageSeatY = viewHeight * 0.72;
    let stageScale = 0.78;
    let stageYaw = -0.34;

    const tmpUnproj = new THREE.Vector3();
    const tmpCamDir = new THREE.Vector3();
    const screenToWorld = (px, py, planeZ, outVec) => {
        const ndcX = (px / viewWidth) * 2 - 1;
        const ndcY = -(py / viewHeight) * 2 + 1;
        tmpUnproj.set(ndcX, ndcY, 0.5).unproject(camera);
        tmpCamDir.copy(tmpUnproj).sub(camera.position).normalize();
        const dist = (planeZ - camera.position.z) / tmpCamDir.z;
        outVec.copy(camera.position).add(tmpCamDir.multiplyScalar(dist));
        return outVec;
    };

    const robotAnchor = new THREE.Group();
    scene.add(robotAnchor);

    const measureLayout = () => {
        viewWidth = Math.max(1, window.innerWidth);
        viewHeight = Math.max(1, window.innerHeight);
        renderer.setSize(viewWidth, viewHeight, false);
        camera.aspect = viewWidth / viewHeight;
        camera.updateProjectionMatrix();

        const isDesktop = viewWidth >= 980;
        heroHeight = hero.offsetHeight || viewHeight;
        if (aboutEl) aboutDocTop = aboutEl.getBoundingClientRect().top + window.scrollY;

        const r = stageEl.getBoundingClientRect();
        stageCenterX = r.left + r.width * 0.5;
        stageSeatY = r.top + r.height * (isDesktop ? 0.8 : 0.78);

        const maxHScale = (r.height / viewHeight) * 1.62;
        const maxWScale = (r.width / viewWidth) * 1.85;
        const fitScale = Math.min(maxHScale, maxWScale);
        stageScale = Math.min(isDesktop ? 0.84 : 0.54, Math.max(0.38, fitScale));
        stageYaw = isDesktop ? -0.34 : -0.14;

        screenToWorld(stageCenterX, stageSeatY, 0, robotAnchor.position);
        robotAnchor.scale.setScalar(stageScale);
        robotAnchor.rotation.y = stageYaw;
    };

    measureLayout();
    window.addEventListener('resize', measureLayout);
    window.addEventListener('load', measureLayout);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(measureLayout);
    }

    // ----------------------------------------------------------------------
    // Load Merged 9-Draw-Call Robot GLB
    // ----------------------------------------------------------------------
    let robotModel = null;
    let headPivot = null;
    let eyeOrigin = null;
    let legFRHip = null;
    let legFRElbow = null;
    let legFLHip = null;
    let legFLElbow = null;
    let legBRHip = null;
    let legBRElbow = null;
    let legBLHip = null;
    let legBLElbow = null;

    const restRot = {
        head: new THREE.Euler(),
        frHip: new THREE.Euler(),
        frElbow: new THREE.Euler(),
        flHip: new THREE.Euler(),
        flElbow: new THREE.Euler(),
        brHip: new THREE.Euler(),
        brElbow: new THREE.Euler(),
        blHip: new THREE.Euler(),
        blElbow: new THREE.Euler()
    };
    let baseModelY = 0;

    const findNode = (root, name) => {
        const clean = name.replace(/\./g, '');
        let found = null;
        root.traverse((obj) => {
            if (!found && (obj.name === name || obj.name.replace(/\./g, '') === clean)) {
                found = obj;
            }
        });
        return found;
    };

    const loader = new GLTFLoader();
    loader.load(
        './robot.glb',
        (gltf) => {
            robotModel = gltf.scene;

            const box = new THREE.Box3().setFromObject(robotModel);
            const center = new THREE.Vector3();
            box.getCenter(center);
            robotModel.position.set(-center.x, -box.min.y, -center.z);
            baseModelY = robotModel.position.y;
            robotAnchor.add(robotModel);

            headPivot = findNode(robotModel, 'Head_Pivot');
            eyeOrigin = findNode(robotModel, 'Eye_Origin') || findNode(robotModel, 'Head_Mesh');
            legFRHip = findNode(robotModel, 'Leg_FR_Hip');
            legFRElbow = findNode(robotModel, 'Leg_FR_Elbow');
            legFLHip = findNode(robotModel, 'Leg_FL_Hip');
            legFLElbow = findNode(robotModel, 'Leg_FL_Elbow');
            legBRHip = findNode(robotModel, 'Leg_BR_Hip');
            legBRElbow = findNode(robotModel, 'Leg_BR_Elbow');
            legBLHip = findNode(robotModel, 'Leg_BL_Hip');
            legBLElbow = findNode(robotModel, 'Leg_BL_Elbow');

            if (headPivot) restRot.head.copy(headPivot.rotation);
            if (legFRHip) restRot.frHip.copy(legFRHip.rotation);
            if (legFRElbow) restRot.frElbow.copy(legFRElbow.rotation);
            if (legFLHip) restRot.flHip.copy(legFLHip.rotation);
            if (legFLElbow) restRot.flElbow.copy(legFLElbow.rotation);
            if (legBRHip) restRot.brHip.copy(legBRHip.rotation);
            if (legBRElbow) restRot.brElbow.copy(legBRElbow.rotation);
            if (legBLHip) restRot.blHip.copy(legBLHip.rotation);
            if (legBLElbow) restRot.blElbow.copy(legBLElbow.rotation);

            robotModel.traverse((child) => {
                if (!child.isMesh) return;
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach((mat) => {
                    if (!mat) return;
                    const matName = mat.name || '';
                    if (matName.includes('Optic_Eye') || matName === 'emi') {
                        mat.emissive = new THREE.Color(0xf4f8ff);
                        mat.emissiveIntensity = 1.85;
                    }
                });
            });

            eyeRayGroup.visible = true;
            lensSprite.visible = true;
            hitSprite.visible = true;
            if (loaderLabel) loaderLabel.classList.add('is-loaded');
            measureLayout();
        },
        undefined,
        () => {
            if (loaderLabel) loaderLabel.classList.add('is-loaded');
        }
    );

    // ----------------------------------------------------------------------
    // Pointer & Auto-Pause Below-the-Fold Loop
    // ----------------------------------------------------------------------
    let pointerActive = false;
    let pointerPxX = viewWidth * 0.42;
    let pointerPxY = viewHeight * 0.42;
    let smoothTargetPxX = pointerPxX;
    let smoothTargetPxY = pointerPxY;

    let paused = false;
    let rafId = null;

    const resumeLoop = () => {
        if (!paused) return;
        paused = false;
        canvas.style.visibility = 'visible';
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
    };

    const pauseLoop = () => {
        if (paused) return;
        paused = true;
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        canvas.style.visibility = 'hidden';
    };

    window.addEventListener('pointermove', (e) => {
        if (paused) return;
        pointerActive = true;
        pointerPxX = e.clientX;
        pointerPxY = e.clientY;
    }, { passive: true });

    window.addEventListener('scroll', () => {
        const aboutTop = aboutDocTop - window.scrollY;
        if (aboutTop > 4 && paused) {
            resumeLoop();
        }
    }, { passive: true });

    // ----------------------------------------------------------------------
    // Shutter Lift State + Adaptive DPR Monitor
    // ----------------------------------------------------------------------
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const smoothstep = (e0, e1, x) => {
        const t = clamp01((x - e0) / (e1 - e0));
        return t * t * (3 - 2 * t);
    };

    let smoothPreGrip = 0;
    let smoothShutterHoist = 0;
    let lastShutterWritten = -1;
    let lastMxWritten = -999;
    let lastMyWritten = -999;
    let slowFrames = 0;

    const upAxis = new THREE.Vector3(0, 1, 0);
    const eyeWorldPos = new THREE.Vector3();
    const headWorldPos = new THREE.Vector3();
    const targetWorldPos = new THREE.Vector3();
    const rayDir = new THREE.Vector3();
    const beamQuat = new THREE.Quaternion();
    const localTarget = new THREE.Vector3();
    const invAnchorMat = new THREE.Matrix4();

    const clock = new THREE.Clock();
    applyThemeMode();

    function animate() {
        if (paused) return;

        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.elapsedTime;
        const damp = (speed) => (prefersReducedMotion ? 1 : 1 - Math.exp(-speed * dt));

        // Adaptive DPR safeguard if GPU is struggling
        if (dt > 0.024 && currentDpr > 1.0) {
            slowFrames += 1;
            if (slowFrames >= 6) {
                currentDpr = 1.0;
                renderer.setPixelRatio(1.0);
                renderer.setSize(viewWidth, viewHeight, false);
                slowFrames = 0;
            }
        } else {
            slowFrames = 0;
        }

        const sy = window.scrollY;
        const aboutTop = aboutDocTop - sy;
        const shutterRaw = clamp01(1 - aboutTop / Math.max(1, heroHeight));

        if (aboutEl && Math.abs(shutterRaw - lastShutterWritten) > 0.002) {
            lastShutterWritten = shutterRaw;
            aboutEl.style.setProperty('--shutter-open', shutterRaw.toFixed(3));
        }

        // Pause WebGL completely (0% GPU) once the #about shutter fully covers the Hero
        if (shutterRaw >= 0.995) {
            pauseLoop();
            return;
        }

        beamUniforms.uTime.value = t;

        // 1. Physical Shutter Grip -> Hoist Motion (Forward & Reverse)
        const preGripTarget = smoothstep(0.01, 0.16, shutterRaw) * (1 - smoothstep(0.26, 0.44, shutterRaw));
        const hoistTarget = smoothstep(0.08, 0.88, shutterRaw);
        smoothPreGrip += (preGripTarget - smoothPreGrip) * damp(16);
        smoothShutterHoist += (hoistTarget - smoothShutterHoist) * damp(14);

        // 2. Cursor / Idle Sweep Target
        let goalPxX = pointerPxX;
        let goalPxY = pointerPxY;
        if (!pointerActive && !prefersReducedMotion) {
            goalPxX = viewWidth * (0.38 + Math.sin(t * 0.65) * 0.16);
            goalPxY = viewHeight * (0.4 + Math.cos(t * 0.9) * 0.1);
        }

        const ptrAlpha = damp(14);
        smoothTargetPxX += (goalPxX - smoothTargetPxX) * ptrAlpha;
        smoothTargetPxY += (goalPxY - smoothTargetPxY) * ptrAlpha;
        screenToWorld(smoothTargetPxX, smoothTargetPxY, 2.0, targetWorldPos);

        if (robotModel) {
            const hoist = smoothShutterHoist;
            const grip = smoothPreGrip;
            const idleBob = prefersReducedMotion ? 0 : Math.sin(t * 1.55) * 0.032 * (1 - hoist);

            robotModel.position.y = baseModelY - grip * 0.14 + hoist * 0.42 + idleBob;
            robotModel.rotation.x = grip * 0.1 - hoist * 0.2;

            // Front arms grip shutter rail -> hoist upward in sync with #about rising
            if (legFRHip && legFRElbow) {
                legFRHip.rotation.x = restRot.frHip.x + grip * 0.34 - hoist * 1.32;
                legFRHip.rotation.z = restRot.frHip.z - hoist * 0.22;
                legFRElbow.rotation.x = restRot.frElbow.x - grip * 0.25 - hoist * 0.62;
            }
            if (legFLHip && legFLElbow) {
                legFLHip.rotation.x = restRot.flHip.x + grip * 0.3 - hoist * 1.08;
                legFLHip.rotation.z = restRot.flHip.z + hoist * 0.18;
                legFLElbow.rotation.x = restRot.flElbow.x - grip * 0.2 - hoist * 0.48;
            }

            // Rear legs brace backward during the heavy lift
            if (legBRHip) legBRHip.rotation.x = restRot.brHip.x + hoist * 0.26;
            if (legBLHip) legBLHip.rotation.x = restRot.blHip.x + hoist * 0.26;

            robotAnchor.updateMatrixWorld(true);

            // Head tracks cursor
            if (headPivot) {
                headPivot.getWorldPosition(headWorldPos);
                invAnchorMat.copy(robotAnchor.matrixWorld).invert();
                localTarget.copy(targetWorldPos).applyMatrix4(invAnchorMat);
                const localHead = headPivot.position;

                const dx = localTarget.x - localHead.x;
                const dy = localTarget.y - localHead.y;
                const dz = Math.max(0.85, localTarget.z - localHead.z);

                const targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.82, 0.82);
                const targetPitch = THREE.MathUtils.clamp(-Math.atan2(dy, Math.hypot(dx, dz)) - hoist * 0.16, -0.45, 0.55);

                const headAlpha = damp(13);
                headPivot.rotation.y += (restRot.head.y + targetYaw - headPivot.rotation.y) * headAlpha;
                headPivot.rotation.x += (restRot.head.x + targetPitch - headPivot.rotation.x) * headAlpha;
            }

            // Optic ray beam from Eye_Origin to cursor target (fades cleanly as shutter closes)
            if (eyeOrigin) {
                eyeOrigin.getWorldPosition(eyeWorldPos);
                rayDir.copy(targetWorldPos).sub(eyeWorldPos).normalize();
                eyeWorldPos.addScaledVector(rayDir, 0.04);

                const beamDist = Math.max(0.25, targetWorldPos.distanceTo(eyeWorldPos));
                const beamWidthScale = 0.45 + 0.55 * (stageScale / 0.78);
                eyeRayGroup.position.copy(eyeWorldPos);
                beamQuat.setFromUnitVectors(upAxis, rayDir);
                eyeRayGroup.quaternion.copy(beamQuat);
                eyeRayGroup.scale.set(beamWidthScale, beamDist, beamWidthScale);

                if (!prefersReducedMotion) {
                    const posAttr = dustGeo.getAttribute('position');
                    for (let i = 0; i < dustCount; i++) {
                        const yProgress = (dustSeeds[i * 3] + t * 0.08) % 1.0;
                        const r = dustSeeds[i * 3 + 1] * (0.35 + yProgress * 0.9);
                        const ang = dustSeeds[i * 3 + 2] + t * 0.35;
                        posAttr.array[i * 3] = Math.cos(ang) * r;
                        posAttr.array[i * 3 + 1] = yProgress;
                        posAttr.array[i * 3 + 2] = Math.sin(ang) * r;
                    }
                    posAttr.needsUpdate = true;
                }

                const beamFade = Math.max(0, 1 - shutterRaw * 1.15);
                beamUniforms.uOpacity.value = beamFade;
                dustMat.opacity = (isLightTheme ? 0.3 : 0.4) * beamFade;

                lensSprite.position.copy(eyeWorldPos);
                lensSprite.scale.setScalar(0.42 * (stageScale / 0.78) + 0.14);
                lensMat.opacity = (isLightTheme ? 0.48 : 0.62) * beamFade;

                hitSprite.position.copy(targetWorldPos);
                hitMat.opacity = (isLightTheme
                    ? (pointerActive ? 0.3 : 0.18)
                    : (pointerActive ? 0.4 : 0.24)) * beamFade;

                if (beamFade > 0.05 && (Math.abs(smoothTargetPxX - lastMxWritten) > 1 || Math.abs(smoothTargetPxY - lastMyWritten) > 1)) {
                    lastMxWritten = smoothTargetPxX;
                    lastMyWritten = smoothTargetPxY;
                    hero.style.setProperty('--mx', `${smoothTargetPxX.toFixed(0)}px`);
                    hero.style.setProperty('--my', `${smoothTargetPxY.toFixed(0)}px`);
                }
            }
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);
}
