import React, { useState, useRef } from 'react';

export const RetroButton = ({ onClick, label, icon, disabled }) => {
    const [rotation, setRotation] = useState({ x: 0, y: 0 });
    const [isPressed, setIsPressed] = useState(false);
    const [pulse, setPulse] = useState(false);
    const btnRef = useRef(null);

    const handleMouseMove = (e) => {
        if (!btnRef.current || disabled) return;
        const rect = btnRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Calculate tilt based on distance from center
        const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * 10; // Max 10deg
        const rotateX = ((centerY - e.clientY) / (rect.height / 2)) * 10; // Max 10deg

        setRotation({ x: rotateX, y: rotateY });
    };

    const handleMouseDown = () => {
        if (disabled) return;
        setIsPressed(true);
        setPulse(true);
        setTimeout(() => setPulse(false), 80);
        onClick?.();
    };

    const handleMouseUp = () => setIsPressed(false);
    const handleMouseLeave = () => {
        setIsPressed(false);
        setRotation({ x: 0, y: 0 });
    };

    return (
        <div className="retro-scene">
            <button
                ref={btnRef}
                className={`retro-btn ${isPressed ? 'pressed' : ''} ${pulse ? 'pulse' : ''} ${disabled ? 'disabled' : ''}`}
                disabled={disabled}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onTouchStart={handleMouseDown}
                onTouchEnd={handleMouseUp}
                style={{
                    transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
                }}
            >
                <span className="btn-face">
                    <span className="btn-content">
                        <span className="icon">{icon}</span>
                        <span className="label">{label}</span>
                    </span>
                </span>
                <span className="btn-depth"></span>
                <span className="btn-shadow"></span>
            </button>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');

                .retro-scene {
                    width: 100%;
                    perspective: 800px;
                    display: flex;
                    justify-content: center;
                    padding: 10px 0;
                }

                .retro-btn {
                    position: relative;
                    width: 100%;
                    height: 60px;
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0;
                    transform-style: preserve-3d;
                    transition: transform 0.1s ease-out;
                    user-select: none;
                    -webkit-tap-highlight-color: transparent;
                }

                .retro-btn.pulse {
                    animation: clickSquish 0.08s ease-out;
                }

                @keyframes clickSquish {
                    0% { transform: scale(1) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); }
                    50% { transform: scale(0.96) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); }
                    100% { transform: scale(1) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); }
                }

                .btn-face {
                    position: absolute;
                    inset: 0;
                    background: #ff6e0d;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 3;
                    transform: translateZ(10px);
                    transition: transform 0.1s, background 0.1s;
                    box-shadow: inset 0 2px 0 rgba(255,255,255,0.4);
                    border: 2px solid #bb5400;
                }

                .retro-btn.pressed .btn-face {
                    transform: translateZ(2px);
                    background: #ff8533;
                }

                .btn-content {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    font-family: 'Press Start 2P', cursive;
                    color: white;
                }

                .icon { font-size: 24px; filter: drop-shadow(0 2px 0 rgba(0,0,0,0.2)); }
                .label { 
                    font-size: 14px; 
                    font-weight: 900; 
                    letter-spacing: 2px;
                    text-shadow: 0 3px 0 rgba(0,0,0,0.3);
                }

                /* Button Sides (Depth) */
                .btn-depth {
                    position: absolute;
                    inset: 0;
                    background: #bb5400;
                    border-radius: 12px;
                    z-index: 2;
                    transform: translateZ(0);
                    box-shadow: 0 8px 0 #8a3d00;
                }

                /* Dynamic Bottom Shadow */
                .btn-shadow {
                    position: absolute;
                    inset: 4px;
                    background: rgba(0,0,0,0.3);
                    border-radius: 12px;
                    z-index: 1;
                    transform: translateZ(-20px) translateY(12px);
                    filter: blur(8px);
                    transition: opacity 0.1s;
                }

                .retro-btn.pressed .btn-shadow {
                    opacity: 0.6;
                    transform: translateZ(-20px) translateY(4px);
                }

                .retro-btn:hover .btn-face {
                    filter: brightness(1.05);
                }

                .retro-btn.disabled {
                    cursor: not-allowed;
                    filter: grayscale(0.5) opacity(0.7);
                }
                .retro-btn.disabled .btn-depth {
                    background: #666;
                    box-shadow: 0 4px 0 #444;
                }
            `}</style>
        </div>
    );
};
