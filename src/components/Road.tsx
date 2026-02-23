'use client';

import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/hooks/useGameStore';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';

const SEGMENT_LENGTH = 100;
const NUM_SEGMENTS = 5;

export function Road() {
    const [segments, setSegments] = useState<number[]>([]);
    const { status, distance } = useGameStore();

    useMemo(() => {
        const initialSegments = [];
        for (let i = 0; i < NUM_SEGMENTS; i++) {
            initialSegments.push(-i * SEGMENT_LENGTH);
        }
        setSegments(initialSegments);
    }, []);

    useFrame((state) => {
        if (status !== 'PLAYING') return;

        const cameraZ = state.camera.position.z;

        setSegments((prev) => {
            const sorted = [...prev].sort((a, b) => b - a);
            const first = sorted[0];
            if (first > cameraZ + 50) {
                const last = sorted[sorted.length - 1];
                return [...prev.filter(s => s !== first), last - SEGMENT_LENGTH];
            }
            return prev;
        });
    });

    return (
        <group>
            {segments.map((z) => (
                <RoadSegment key={z} position={[0, 0, z]} />
            ))}
        </group>
    );
}

function RoadSegment({ position }: { position: [number, number, number] }) {
    const incrementDeliveries = useGameStore((state) => state.incrementDeliveries);

    const items = useMemo(() => {
        const houses = [];
        const obs = [];
        for (let i = 0; i < 4; i++) {
            const side = Math.random() > 0.5 ? 7 : -7;
            const zOffset = (Math.random() - 0.5) * SEGMENT_LENGTH * 0.8;
            houses.push({ x: side, z: zOffset, id: Math.random() });
        }
        for (let i = 0; i < 2; i++) {
            const ln = Math.floor(Math.random() * 3) - 1;
            const zOffset = (Math.random() - 0.5) * SEGMENT_LENGTH * 0.8;
            obs.push({ x: ln * 3.5, z: zOffset, id: Math.random() });
        }
        return { houses, obs };
    }, []);

    return (
        <group position={position}>
            {/* Road */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <planeGeometry args={[12, SEGMENT_LENGTH]} />
                <meshStandardMaterial color="#222" />
            </mesh>

            {/* Grass */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[200, SEGMENT_LENGTH]} />
                <meshStandardMaterial color="#1a3d16" />
            </mesh>

            {/* Lines */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <planeGeometry args={[0.2, SEGMENT_LENGTH]} />
                <meshStandardMaterial color="yellow" />
            </mesh>

            {items.houses.map((h) => (
                <House
                    key={h.id}
                    position={[h.x, 1.5, h.z]}
                    onDeliver={() => incrementDeliveries()}
                />
            ))}

            {items.obs.map((o) => (
                <Obstacle key={o.id} position={[o.x, 0.5, o.z]} />
            ))}
        </group>
    );
}

function House({ position, onDeliver }: { position: [number, number, number], onDeliver: () => void }) {
    const [delivered, setDelivered] = useState(false);

    const handleIntersection = () => {
        if (!delivered) {
            setDelivered(true);
            onDeliver();
        }
    };

    return (
        <group position={position}>
            {/* House Sensor (Side proximity) */}
            <RigidBody
                type="fixed"
                sensor
                colliders={false}
                onIntersectionEnter={handleIntersection}
            >
                <CuboidCollider args={[4, 5, 2]} />
            </RigidBody>

            <mesh castShadow>
                <boxGeometry args={[4, 3, 4]} />
                <meshStandardMaterial color={delivered ? "#4ade80" : "white"} />
            </mesh>
            <mesh position={[0, 2, 0]} castShadow>
                <coneGeometry args={[3.2, 2, 4]} rotation={[0, Math.PI / 4, 0]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
        </group>
    );
}

function Obstacle({ position }: { position: [number, number, number] }) {
    return (
        <RigidBody type="fixed" colliders="cuboid" position={position}>
            <mesh castShadow>
                <boxGeometry args={[2, 1.2, 3.5]} />
                <meshStandardMaterial color="#1e40af" />
            </mesh>
            {/* Truck-like shape for obstacle */}
            <mesh position={[0, 0.5, -0.8]} castShadow>
                <boxGeometry args={[1.8, 0.8, 1.2]} />
                <meshStandardMaterial color="#1e3a8a" />
            </mesh>
        </RigidBody>
    );
}
