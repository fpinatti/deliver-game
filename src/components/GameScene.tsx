'use client';

import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { PerspectiveCamera, Environment, Sky } from '@react-three/drei';
import { Suspense } from 'react';
import { Truck } from './Truck';
import { Road } from './Road';
import { Controls } from './Controls';
import { useGameStore } from '@/hooks/useGameStore';

export function GameScene() {
    const { status, score, speed, deliveries } = useGameStore();

    return (
        <div style={{ width: '100vw', height: '100vh', background: '#000', position: 'relative', overflow: 'hidden' }}>
            <Canvas shadows>
                <Suspense fallback={null}>
                    <PerspectiveCamera makeDefault position={[0, 5, 10]} fov={50} />
                    <ambientLight intensity={0.5} />
                    <directionalLight
                        position={[10, 10, 5]}
                        intensity={1}
                        castShadow
                        shadow-mapSize={[1024, 1024]}
                    />
                    <Sky sunPosition={[100, 20, 100]} />
                    <Environment preset="city" />

                    <Physics gravity={[0, -9.81, 0]}>
                        <Truck />
                        <Road />
                    </Physics>
                </Suspense>
            </Canvas>

            <Controls />

            {/* HUD */}
            <div style={hudStyle}>
                <div>SCORE: {score}</div>
                <div>SPEED: {Math.round(speed * 3.6)} km/h</div>
                <div>DELIVERED: {deliveries}</div>
            </div>

            {status === 'START' && (
                <div style={overlayStyle}>
                    <h1 style={titleStyle}>TRUCK DELIVER</h1>
                    <p style={textStyle}>Swipe Left/Right to change lanes</p>
                    <p style={textStyle}>Hold to accelerate</p>
                    <button style={buttonStyle} onClick={() => useGameStore.getState().startGame()}>
                        START GAME
                    </button>
                </div>
            )}

            {status === 'GAMEOVER' && (
                <div style={overlayStyle}>
                    <h1 style={titleStyle}>CRASHED!</h1>
                    <p style={textStyle}>Final Score: {score}</p>
                    <button style={buttonStyle} onClick={() => useGameStore.getState().resetGame()}>
                        TRY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
}

const hudStyle: React.CSSProperties = {
    position: 'absolute',
    top: '20px',
    left: '20px',
    color: '#fff',
    fontFamily: 'monospace',
    fontSize: '1.5rem',
    textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
    pointerEvents: 'none',
    zIndex: 15,
};

const overlayStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: 'white',
    fontFamily: 'sans-serif',
    zIndex: 20,
};

const titleStyle: React.CSSProperties = {
    fontSize: '3rem',
    marginBottom: '1rem',
    textAlign: 'center',
};

const textStyle: React.CSSProperties = {
    fontSize: '1.2rem',
    marginBottom: '0.5rem',
};

const buttonStyle: React.CSSProperties = {
    padding: '1rem 2rem',
    fontSize: '1.5rem',
    cursor: 'pointer',
    backgroundColor: '#f0ad4e',
    border: 'none',
    borderRadius: '5px',
    color: 'black',
    fontWeight: 'bold',
    marginTop: '2rem',
};
