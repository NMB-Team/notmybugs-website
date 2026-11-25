import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import copy from '../../content/en/home.json'
import { preventProtectedAssetAction } from '../../shared/protectAsset'
import LogoModel from './LogoModel'
import './LogoScene.scss'

type LogoSceneProps = {
	onRevealed: () => void
}

const bevelShader = {
	uniforms: { tDiffuse: { value: null } },
	vertexShader: `
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
		}
	`,
	fragmentShader: `
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		vec4 sampleFace(vec2 uv, vec3 center, float spatialWeight) {
			vec4 neighbor = texture2D(tDiffuse, uv);
			float contrast = length(neighbor.rgb - center);
			float weight = spatialWeight * step(0.999, neighbor.a)
				* (1.0 - smoothstep(0.08, 0.22, contrast));

			return vec4(neighbor.rgb * weight, weight);
		}

		void main() {
			vec4 color = texture2D(tDiffuse, vUv);
			if (color.a > 0.0) {
				vec2 texel = 1.0 / vec2(textureSize(tDiffuse, 0));
				vec4 face = vec4(color.rgb, 1.0);

				for (int ring = 1; ring <= 3; ring++) {
					float distance = float(ring);
					vec2 offset = 7.0 * distance * texel;
					vec2 horizontal = vec2(offset.x, 0.0);
					vec2 vertical = vec2(0.0, offset.y);
					float weight = 1.0 - 0.2 * distance;

					face += sampleFace(vUv + horizontal, color.rgb, weight);
					face += sampleFace(vUv - horizontal, color.rgb, weight);
					face += sampleFace(vUv + vertical, color.rgb, weight);
					face += sampleFace(vUv - vertical, color.rgb, weight);
				}

				color.rgb = face.rgb / face.a;

				vec2 radius = 4.0 * texel;
				vec2 x = vec2(radius.x, 0.0);
				vec2 y = vec2(0.0, radius.y);
				vec2 edge = vec2(
					texture2D(tDiffuse, vUv - x).a - texture2D(tDiffuse, vUv + x).a,
					texture2D(tDiffuse, vUv - y).a - texture2D(tDiffuse, vUv + y).a
				);

				// keep the bevel inside the logo's alpha mask
				float shade = dot(edge, vec2(-0.45, 0.65));
				color.rgb *= 1.0 + 0.28 * shade;
			}

			gl_FragColor = color;
		}
	`,
}

function EdgeSmoothing() {
	const { gl, scene, camera, size, viewport } = useThree()
	const composerRef = useRef<EffectComposer | null>(null)

	useEffect(() => {
		const composer = new EffectComposer(gl)
		const passes = [
			new RenderPass(scene, camera),
			new OutputPass(),
			new ShaderPass(bevelShader),
			new FXAAPass(),
		]

		for (const pass of passes) {
			composer.addPass(pass)
		}

		composerRef.current = composer

		return () => {
			composerRef.current = null

			for (const pass of passes) {
				pass.dispose()
			}

			composer.dispose()
		}
	}, [gl, scene, camera])

	useEffect(() => {
		const composer = composerRef.current

		if (composer) {
			composer.setPixelRatio(viewport.dpr)
			composer.setSize(size.width, size.height)
		}
	}, [gl, scene, camera, size.width, size.height, viewport.dpr])

	useFrame((_, delta) => {
		composerRef.current?.render(delta)
	}, 1)

	return null
}

export default function LogoScene({ onRevealed }: LogoSceneProps) {
	const [ready, setReady] = useState(false)
	const handleReady = useCallback(() => setReady(true), [])

	return (
		<section
			className={`logo-stage${ready ? ' logo-stage--ready' : ''}`}
			aria-label={copy.logoLabel}
			onContextMenu={preventProtectedAssetAction}
			onCopy={preventProtectedAssetAction}
			onDragStart={preventProtectedAssetAction}
			onAnimationEnd={event => {
				if (event.animationName === 'logo-reveal') {
					onRevealed()
				}
			}}
		>
			<Canvas
				camera={{ position: [0, 0, 4.8], fov: 40 }}
				dpr={2}
				gl={{ antialias: true, alpha: true }}
			>
				<ambientLight intensity={1.8} />
				<directionalLight position={[3, 4, 5]} intensity={2.8} />

				<LogoModel onReady={handleReady} />
				<EdgeSmoothing />
			</Canvas>
		</section>
	)
}
