import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

export function useGameLoop() {
    const tick = useGameStore((state) => state.tick);
    const requestRef = useRef();
    const previousTimeRef = useRef();

    const animate = (time) => {
        if (previousTimeRef.current !== undefined) {
            const deltaTime = time - previousTimeRef.current;

            // Convert to seconds for easier calculations
            // Cap delta time to prevent huge jumps from background throttling (max 1s)
            const deltaSeconds = Math.min(deltaTime / 1000, 1.0);

            tick(deltaSeconds);
        }
        previousTimeRef.current = time;
        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current);
    }, [tick]);
}
