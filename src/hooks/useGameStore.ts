import { create } from 'zustand';

interface GameState {
    status: 'START' | 'PLAYING' | 'GAMEOVER';
    speed: number;
    maxSpeed: number;
    distance: number;
    score: number;
    deliveries: number;
    lane: number; // -1: Left, 0: Center, 1: Right

    // Actions
    startGame: () => void;
    setGameOver: () => void;
    resetGame: () => void;
    setSpeed: (speed: number) => void;
    setLane: (lane: number) => void;
    addScore: (points: number) => void;
    incrementDeliveries: () => void;
    updateDistance: (delta: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
    status: 'START',
    speed: 0,
    maxSpeed: 50,
    distance: 0,
    score: 0,
    deliveries: 0,
    lane: 0,

    startGame: () => set({ status: 'PLAYING', speed: 5 }),
    setGameOver: () => set({ status: 'GAMEOVER', speed: 0 }),
    resetGame: () => set({
        status: 'START',
        speed: 0,
        distance: 0,
        score: 0,
        deliveries: 0,
        lane: 0,
    }),
    setSpeed: (speed) => set((state) => ({
        speed: Math.min(speed, state.maxSpeed)
    })),
    setLane: (lane) => set({ lane: Math.max(-1, Math.min(1, lane)) }),
    addScore: (points) => set((state) => ({ score: state.score + points })),
    incrementDeliveries: () => set((state) => ({
        deliveries: state.deliveries + 1,
        score: state.score + 100
    })),
    updateDistance: (delta) => set((state) => ({
        distance: state.distance + delta
    })),
}));
