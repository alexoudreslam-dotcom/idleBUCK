import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

export function FloatingText() {
    const totalCooked = useGameStore(state => state.totalTendersCooked);
    const totalSold = useGameStore(state => state.totalTendersSold);
    const lastEvent = useGameStore(state => state.lastEvent);

    const [texts, setTexts] = useState([]);
    const prevCooked = useRef(totalCooked);
    const prevSold = useRef(totalSold);
    const prevEventId = useRef(lastEvent?.id);

    // Watch for Fry
    useEffect(() => {
        if (totalCooked > prevCooked.current) {
            addText('+1 🍗', '50%', '50%', '#fff');
            prevCooked.current = totalCooked;
        }
    }, [totalCooked]);

    // Watch for Sale
    useEffect(() => {
        if (totalSold > prevSold.current) {
            addText('+$12', '75%', '50%', '#ffdab9'); // Goldish
            prevSold.current = totalSold;
        }
    }, [totalSold]);

    // Watch for Misc Actions
    useEffect(() => {
        if (lastEvent && lastEvent.id !== prevEventId.current) {
            // Randomish center pos
            addText(lastEvent.label, '50%', '60%', '#aaa');
            prevEventId.current = lastEvent.id;
        }
    }, [lastEvent]);

    const addText = (text, x, y, color) => {
        const id = Date.now() + Math.random();
        // Add some random jitter to position
        const jitterX = (Math.random() - 0.5) * 10;
        const jitterY = (Math.random() - 0.5) * 10;

        setTexts(prev => [...prev, { id, text, x, y, color, jitterX, jitterY }]);

        // Remove after animation
        setTimeout(() => {
            setTexts(prev => prev.filter(t => t.id !== id));
        }, 1000);
    };

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 100, // On top of visual
            overflow: 'hidden'
        }}>
            {texts.map(item => (
                <div key={item.id} style={{
                    position: 'absolute',
                    left: item.x,
                    top: item.y,
                    color: item.color,
                    fontWeight: 'bold',
                    fontSize: '20px',
                    textShadow: '0 2px 4px rgba(0,0,0,0.8)',
                    animation: 'floatUp 1s ease-out forwards',
                    transform: `translate(${item.jitterX}px, ${item.jitterY}px)`
                }}>
                    {item.text}
                </div>
            ))}
            <style>{`
                @keyframes floatUp {
                    0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
                    100% { transform: translate(-50%, -150%) scale(1.2); opacity: 0; }
                }
            `}</style>
        </div>
    );
}
