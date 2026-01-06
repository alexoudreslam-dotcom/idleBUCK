import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { DINING_LEVELS, TICKETS } from '../data/gameData';
import { ClientSprite } from './ClientSprite';

const CLIENT_LIST = [
    "👩‍🦰", "🧑‍🦰", "👨🏾‍🦰", "👱🏾‍♀️", "👱🏾", "👱🏼‍♂️", "🧑🏻‍🦱", "🧑🏼", "👩🏽‍🦳", "🧑🏽‍🦲", "👨🏼‍🦲", "👨🏼‍🦳", "🧔🏻",
    "👵🏾", "👴🏾", "👳", "👮🏽‍♀️", "👷🏻‍♀️", "🕵🏻‍♀️", "👨🏻‍🎤", "🧑🏽‍🏭", "🧑🏼‍💻", "👨🏻‍🔬"
];

// Fixed Chair Coordinates aligned to the background image tables
const CHAIRS = [
    { id: 1, x: 28, y: 38 }, // Left Table - Top Left
    { id: 2, x: 38, y: 38 }, // Left Table - Top Right
    { id: 3, x: 28, y: 55 }, // Left Table - Bottom Left
    { id: 4, x: 38, y: 55 }, // Left Table - Bottom Right
    { id: 5, x: 69, y: 38 }, // Right Table - Top Left
    { id: 6, x: 79, y: 38 }, // Right Table - Top Right
    { id: 7, x: 69, y: 55 }, // Right Table - Bottom Left
    { id: 8, x: 79, y: 55 }, // Right Table - Bottom Right
];

export const DiningView = () => {
    const {
        customerMorale,
        activeTickets,
        totalCustomersServed,
        diningLevel,
        upgradeDiningRoom,
        cash,
        progressionPhase
    } = useGameStore();

    const [seatedCustomers, setSeatedCustomers] = useState([]);
    const [showUpgradeUI, setShowUpgradeUI] = useState(false);

    // Manage Seating (Synced with Active Tickets via Instance IDs)
    useEffect(() => {
        setSeatedCustomers(prev => {
            const newSeated = activeTickets.map(ticket => {
                const existing = prev.find(p => p.ticketInstanceId === ticket.instanceId);
                if (existing) return existing;

                // Spawning a new customer for this ticket
                const ticketDef = TICKETS.find(t => t.id === ticket.id);
                const occupiedChairs = prev.map(c => c.chairId);
                const emptyChairs = CHAIRS.filter(chair => !occupiedChairs.includes(chair.id));
                const chair = emptyChairs.length > 0
                    ? emptyChairs[Math.floor(Math.random() * emptyChairs.length)]
                    : CHAIRS[Math.floor(Math.random() * CHAIRS.length)];

                return {
                    ...chair,
                    chairId: chair.id,
                    emoji: CLIENT_LIST[Math.floor(Math.random() * CLIENT_LIST.length)],
                    orderIcon: ticketDef ? ticketDef.icon : '❓',
                    ticketInstanceId: ticket.instanceId,
                    id: Math.random(),
                    showBubble: true
                };
            });
            return newSeated;
        });
    }, [activeTickets]);

    // Cleanup bubbles after 2 seconds
    useEffect(() => {
        const hasVisibleBubble = seatedCustomers.some(c => c.showBubble);
        if (!hasVisibleBubble) return;

        const timer = setTimeout(() => {
            setSeatedCustomers(prev => prev.map(c => ({ ...c, showBubble: false })));
        }, 2000);

        return () => clearTimeout(timer);
    }, [seatedCustomers]);

    // Safety Check for Data
    if (!DINING_LEVELS || DINING_LEVELS.length === 0) return <div style={{ color: 'white' }}>Loading Resources...</div>;

    // Determine current background and next upgrade
    const currentLevelParam = DINING_LEVELS.find(l => l.level === (diningLevel || 1)) || DINING_LEVELS[0];
    const nextLevelParam = DINING_LEVELS.find(l => l.level === (diningLevel || 1) + 1);
    const activeCustomers = activeTickets.length;

    // --- VISUAL UPGRADE CARD ---
    const renderUpgradeCard = () => {
        if (!nextLevelParam || !showUpgradeUI) return null;

        const canAfford = cash >= nextLevelParam.price;

        return (
            <div style={upgradeCardStyle}>
                <button
                    onClick={() => {
                        if (canAfford) {
                            upgradeDiningRoom();
                            setShowUpgradeUI(false);
                        }
                    }}
                    style={{
                        ...previewFrameStyle,
                        border: 'none',
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                        padding: '8px',
                        background: '#fff',
                        display: 'block'
                    }}
                >
                    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: '8px' }}>
                        <img
                            src={nextLevelParam.image}
                            alt="Preview"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                filter: canAfford ? 'none' : 'grayscale(1) brightness(0.7)'
                            }}
                        />

                        {/* Status Bar */}
                        <div style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            background: canAfford ? 'rgba(76, 175, 80, 0.9)' : 'rgba(0,0,0,0.7)',
                            color: 'white',
                            padding: '6px',
                            fontSize: '10px',
                            fontWeight: '900',
                            textAlign: 'center',
                            textTransform: 'uppercase'
                        }}>
                            {canAfford ? 'COMPRER L\'AMÉLIORATION' : 'CASH INSUFFISANT'}
                        </div>

                        {!canAfford && (
                            <div style={lockOverlay}>
                                🔒 ${nextLevelParam.price}
                            </div>
                        )}
                    </div>
                </button>
            </div>
        );
    };

    return (
        <div style={{ ...containerStyle, backgroundImage: `url(${currentLevelParam.image})` }}>
            {/* Dark Overlay for ambiance */}
            <div style={darkOverlay} />

            {/* Global Style for Bubble Animation */}
            <style>{`
                @keyframes popIn {
                    0% { transform: scale(0) translateY(20px); opacity: 0; }
                    100% { transform: scale(1) translateY(0); opacity: 1; }
                }
            `}</style>

            {/* UPGRADE UI CENTERED */}
            {nextLevelParam && progressionPhase >= 5 && (
                <button
                    onClick={() => setShowUpgradeUI(!showUpgradeUI)}
                    style={{
                        ...toggleButtonStyle,
                        border: `2px solid ${cash >= nextLevelParam.price ? '#4caf50' : cash >= nextLevelParam.price * 0.5 ? '#ffeb3b' : '#ff5722'}`,
                        boxShadow: cash >= nextLevelParam.price ? '0 0 10px rgba(76, 175, 80, 0.4)' : 'none'
                    }}
                >
                    {showUpgradeUI ? '❌ FERMER' : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>✨ ÉVOLUTION</span>
                            <span style={{ fontSize: '10px', opacity: 0.8, backgroundColor: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '10px' }}>
                                ${nextLevelParam.price}
                            </span>
                        </div>
                    )}
                </button>
            )}
            {renderUpgradeCard()}

            {/* Clients Area */}
            <div style={floorArea}>
                {seatedCustomers.map(sc => (
                    <div key={sc.ticketInstanceId} style={{
                        position: 'absolute',
                        left: `${sc.x}%`,
                        top: `${sc.y}%`,
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        zIndex: Math.floor(sc.y * 10),
                    }}>
                        {/* Order Bubble */}
                        {sc.showBubble && (
                            <div style={bubbleStyle}>
                                {sc.orderIcon}
                                <div style={bubbleTail} />
                            </div>
                        )}

                        <ClientSprite mood={sc.mood || 80} emoji={sc.emoji} id={sc.chairId} />
                    </div>
                ))}
            </div>
        </div>
    );
};

// ... Styles
const bubbleTail = {
    position: 'absolute',
    bottom: '-6px',
    left: '50%',
    transform: 'translateX(-50%) rotate(45deg)',
    width: '10px',
    height: '10px',
    backgroundColor: 'white',
    borderRight: '2px solid #333',
    borderBottom: '2px solid #333',
};

// --- STYLES ---

const upgradeCardStyle = {
    position: 'absolute',
    top: '22%', // Lower down to avoid overlap with Close button
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '15px' // Space between button and image
};

const upgradeButtonStyle = {
    padding: '12px 30px',
    backgroundColor: '#ff6e0d', // Fallback
    background: 'linear-gradient(to bottom, #ff8c42, #ff6e0d)', // 3D Gradient
    borderRadius: '30px',
    border: 'none',
    borderBottom: '4px solid #d95a00', // 3D edge
    color: 'white',
    fontSize: '16px',
    fontWeight: '900',
    cursor: 'pointer',
    boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'transform 0.1s',
};

const previewFrameStyle = {
    width: '260px',
    height: '160px',
    backgroundColor: 'white',
    padding: '8px', // White border effect
    borderRadius: '16px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
    position: 'relative',
    transform: 'rotate(-2deg)', // Slight playful tilt
    zIndex: 1
};

const lockOverlay = {
    position: 'absolute',
    top: '8px',
    left: '8px',
    right: '8px',
    bottom: '8px',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '18px',
    backdropFilter: 'blur(2px)'
};

const toggleButtonStyle = {
    position: 'absolute',
    top: '20px',
    right: '20px',
    zIndex: 200,
    padding: '8px 15px',
    background: 'rgba(0,0,0,0.7)',
    border: '2px solid #ff6e0d',
    borderRadius: '20px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '900',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '5px'
};

// ... Styles
const containerStyle = {
    flex: 1,
    height: '100%',
    width: '100%',
    position: 'relative',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    overflow: 'hidden'
};

const darkOverlay = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    pointerEvents: 'none'
};

const statItem = {
    // Add any specific styles for stat items if needed
};

const floorArea = {
    position: 'relative',
    width: '100%',
    height: '60%', // Adjust based on background image and desired floor area
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingBottom: '5%', // Space from bottom
    zIndex: 10
};

const chair = {
    position: 'absolute',
    width: '40px',
    height: '40px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '24px',
    zIndex: 2
};

const customerStyle = {
    position: 'absolute',
    fontSize: '32px', // Match chef size roughly
    transform: 'translate(-50%, -100%)', // Center bottom anchor
    filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))',
    transition: 'all 0.5s ease',
};

const bubbleStyle = {
    position: 'absolute',
    bottom: '45px',
    backgroundColor: '#fff',
    border: '2px solid #333',
    borderRadius: '16px',
    padding: '4px 10px',
    fontSize: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
};

const overlayStyle = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: '20px',
    background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-end',
    pointerEvents: 'none',
};

const infoBox = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
};

const titleStyle = {
    fontSize: '14px',
    fontWeight: '900',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
};

const subtitleStyle = {
    fontSize: '10px',
    color: '#ccc',
    fontWeight: '600',
    background: 'rgba(0,0,0,0.5)',
    padding: '2px 8px',
    borderRadius: '10px',
};
