'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, RapierRigidBody, CuboidCollider } from '@react-three/rapier';
import { useGameStore } from '@/hooks/useGameStore';
import * as THREE from 'three';

export function Truck() {
    const rb = useRef<RapierRigidBody>(null);
    const { lane, speed, setGameOver, status } = useGameStore();

    // Target X position based on lane (-1, 0, 1)
    const targetX = lane * 3.5;

    useFrame((state, delta) => {
        if (status !== 'PLAYING' || !rb.current) return;

        // Movement logic
        const currentPos = rb.current.translation();

        // Smooth lane switching
        const newX = THREE.MathUtils.lerp(currentPos.x, targetX, 0.1);

        // Maintain constant forward speed (or updated by controls)
        // In our runner, the truck stays at Z=0 (visually) and the road moves? 
        // Actually, in many runners, the truck moves forward and the camera follows.
        // Let's have the truck move forward in Z.

        rb.current.setTranslation({ x: newX, y: currentPos.y, z: currentPos.z - speed * delta }, true);

        // Update camera to follow truck
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, newX, 0.05);
        state.camera.position.z = currentPos.z + 10;
        state.camera.lookAt(newX, 0, currentPos.z - 10);
    });

    const onCollision = () => {
        if (status === 'PLAYING') {
            setGameOver();
        }
    };

    return (
        <RigidBody
            ref={rb}
            type="dynamic"
            colliders={false}
            enabledRotations={[false, false, false]}
            onCollisionEnter={onCollision}
            position={[0, 1, 0]}
        >
            <CuboidCollider args={[1, 0.5, 2]} />

            {/* Basic Truck Mesh */}
            <group>
                {/* Chassis */}
                <mesh castShadow>
                    <boxGeometry args={[2, 1, 4]} />
                    <meshStandardMaterial color="red" />
                </mesh>
                {/* Cabin */}
                <mesh position={[0, 1, -1]} castShadow>
                    <boxGeometry args={[1.8, 1, 1.5]} />
                    <meshStandardMaterial color="darkred" />
                </mesh>
                {/* Wheels */}
                {[[-1, -0.5, 1.5], [1, -0.5, 1.5], [-1, -0.5, -1.5], [1, -0.5, -1.5]].map((pos, i) => (
                    <mesh key={i} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.5, 0.5, 0.4, 16]} />
                        <meshStandardMaterial color="black" />
                    </mesh>
                ))}
            </group>
        </RigidBody>
    );
}
