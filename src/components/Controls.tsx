'use client';

import { useEffect, useCallback } from 'react';
import { useDrag } from '@use-gesture/react';
import { useGameStore } from '@/hooks/useGameStore';

export function Controls() {
    const { lane, setLane, speed, setSpeed, status, startGame } = useGameStore();

    const handleSwipe = useCallback((direction: 'left' | 'right') => {
        if (status !== 'PLAYING') return;
        if (direction === 'left' && lane > -1) setLane(lane - 1);
        if (direction === 'right' && lane < 1) setLane(lane + 1);
    }, [lane, setLane, status]);

    const bind = useDrag(({ swipe: [swipeX], last, tapping }) => {
        if (status !== 'PLAYING') {
            if (last && tapping) startGame();
            return;
        }

        if (swipeX === -1) handleSwipe('left');
        if (swipeX === 1) handleSwipe('right');
    }, { swipe: { distance: 10 } });

    // Keyboard controls for desktop
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (status !== 'PLAYING') {
                if (e.code === 'Space' || e.code === 'Enter') startGame();
                return;
            }

            if (e.key === 'ArrowLeft' || e.key === 'a') handleSwipe('left');
            if (e.key === 'ArrowRight' || e.key === 'd') handleSwipe('right');
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleSwipe, status, startGame]);

    // Acceleration logic: while touching/clicking, increase speed
    useEffect(() => {
        let interval: NodeJS.Timeout;
        const updateAcceleration = (isAccelerating: boolean) => {
            if (status !== 'PLAYING') return;

            clearInterval(interval);
            interval = setInterval(() => {
                const { speed, maxSpeed } = useGameStore.getState();
                if (isAccelerating) {
                    useGameStore.getState().setSpeed(speed + 0.5);
                } else {
                    // Natural deceleration
                    useGameStore.getState().setSpeed(Math.max(10, speed - 0.2));
                }
            }, 50);
        };

        const onStart = () => updateAcceleration(true);
        const onEnd = () => updateAcceleration(false);

        window.addEventListener('mousedown', onStart);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchstart', onStart);
        window.addEventListener('touchend', onEnd);

        return () => {
            clearInterval(interval);
            window.removeEventListener('mousedown', onStart);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchstart', onStart);
            window.removeEventListener('touchend', onEnd);
        };
    }, [status]);

    return (
        <div
            {...bind()}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                touchAction: 'none',
                zIndex: 5
            }}
        />
    );
}
