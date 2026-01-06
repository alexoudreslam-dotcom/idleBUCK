import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { DIALOGUE_POOL, KITCHEN_LEVELS } from '../data/gameData';

export const KitchenView = () => {
    const {
        staff, manualClickCount,
        kitchenLevel, upgradeKitchenLevel, cash,
        progressionPhase, cookedCapacity,
        phase0Notifications, totalCustomersServed
    } = useGameStore();

    const [showUpgradeUI, setShowUpgradeUI] = useState(false);

    // Movement bounds (in percentage of container)
    const BOUNDS = {
        minY: 40,
        maxY: 80,
        minX: 10,
        maxX: 90
    };

    // Character State
    const [staffPositions, setStaffPositions] = useState([]);
    const [isVibrating, setIsVibrating] = useState(false);

    // Determine current and next levels
    const currentLevelParam = KITCHEN_LEVELS.find(l => l.level === (kitchenLevel || 1)) || KITCHEN_LEVELS[0];
    const nextLevelParam = KITCHEN_LEVELS.find(l => l.level === (kitchenLevel || 1) + 1);

    // Trigger Vibration on Click
    useEffect(() => {
        if (manualClickCount > 0) {
            setIsVibrating(true);
            const timer = setTimeout(() => setIsVibrating(false), 150); // Vibrate for 150ms
            return () => clearTimeout(timer);
        }
    }, [manualClickCount]);

    // Initialize/Update Staff Positions
    useEffect(() => {
        setStaffPositions(prev => {
            return staff.map((s, index) => {
                const existing = prev.find(p => p.id === s.id);
                if (existing) return existing;

                const isLeft = index % 2 === 0;
                const homeX = isLeft ? 30 : 70;

                return {
                    id: s.id,
                    x: homeX,
                    y: 60,
                    bubble: s.intro || null,
                    targetX: homeX,
                    targetY: 60,
                    isMoving: false
                };
            });
        });

        if (staff.length > 0 && staff[staff.length - 1].intro) {
            setTimeout(() => {
                setStaffPositions(prev => prev.map(sp => ({ ...sp, bubble: null })));
            }, 4000);
        }
    }, [staff.length]);

    // Autonomous Movement Loop
    useEffect(() => {
        const interval = setInterval(() => {
            setStaffPositions(prev => prev.map(sp => {
                if (!sp.isMoving && Math.random() < 0.3) {
                    const newX = BOUNDS.minX + Math.random() * (BOUNDS.maxX - BOUNDS.minX);
                    const newY = BOUNDS.minY + Math.random() * (BOUNDS.maxY - BOUNDS.minY);
                    return { ...sp, targetX: newX, targetY: newY, isMoving: true };
                }

                if (sp.isMoving) {
                    const dx = sp.targetX - sp.x;
                    const dy = sp.targetY - sp.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 2) {
                        return { ...sp, isMoving: false };
                    }

                    const step = 2;
                    const angle = Math.atan2(dy, dx);

                    return {
                        ...sp,
                        x: sp.x + Math.cos(angle) * step,
                        y: sp.y + Math.sin(angle) * step
                    };
                }

                return sp;
            }));
        }, 200);

        return () => clearInterval(interval);
    }, []);

    // Handle speech bubbles on manual click
    useEffect(() => {
        if (manualClickCount > 0 && staff.length > 0) {
            const randomIdx = Math.floor(Math.random() * staffPositions.length);
            const randomPhrase = DIALOGUE_POOL[Math.floor(Math.random() * DIALOGUE_POOL.length)];

            setStaffPositions(prev => prev.map((sp, idx) =>
                idx === randomIdx ? { ...sp, bubble: randomPhrase } : sp
            ));

            setTimeout(() => {
                setStaffPositions(prev => prev.map((sp, idx) =>
                    idx === randomIdx ? { ...sp, bubble: null } : sp
                ));
            }, 2000);
        }
    }, [manualClickCount]);

    return (
        <div style={containerStyle}>
            {/* Kitchen Background */}
            {progressionPhase === 0 ? (
                <>
                    <div style={{ ...bgStyle, backgroundColor: '#000' }} />

                    {/* Phase 0 HUD Overlay */}
                    <div style={mobileHudTopLeft}>
                        <span style={mobileHudLabel}>CASH</span>
                        <span style={mobileHudValue}>${cash}</span>
                    </div>

                    <div style={mobileHudTopRight}>
                        <span style={mobileHudLabel}>LIVRÉES</span>
                        <span style={mobileHudValue}>{totalCustomersServed}/{cookedCapacity}</span>
                    </div>

                    {/* Stacked Notifications Container */}
                    <div style={notificationsStack} className="notifications-stack">
                        {[...phase0Notifications]
                            .sort((a, b) => {
                                if (a.status === 'delivered' && b.status !== 'delivered') return 1;
                                if (a.status !== 'delivered' && b.status === 'delivered') return -1;
                                return b.id - a.id;
                            })
                            .map((notif) => (
                                <div key={notif.id} style={{
                                    ...notificationPopup,
                                    position: 'relative',
                                    top: 'auto',
                                    left: 'auto',
                                    transform: 'none',
                                    margin: '0 auto 10px auto',
                                    opacity: notif.status === 'delivered' ? 0.9 : 1,
                                    backgroundColor: notif.status === 'delivered' ? '#e8f5e9' : 'rgba(255, 255, 255, 0.85)',
                                    border: notif.status === 'delivered' ? '2px solid #4caf50' : 'none',
                                }}>
                                    <div style={notifHeader}>
                                        <div style={uberIcon}>Uber<br />Eats</div>
                                        <span style={notifTitle}>Uber Eats</span>
                                        <span style={{
                                            ...notifTime,
                                            color: notif.status === 'delivered' ? '#4caf50' : (notif.status === 'delivering' ? '#ff6e0d' : '#666'),
                                            fontWeight: '900'
                                        }}>
                                            {notif.status === 'delivered' ? '✅ LIVRÉE +$10' : (notif.status === 'delivering' ? '⏳ EN PRÉPARATION...' : 'maintenant')}
                                        </span>
                                    </div>
                                    <div style={notifBody}>
                                        {notif.status !== 'delivered' && (
                                            <div style={{
                                                fontSize: '10px',
                                                fontWeight: '900',
                                                color: '#ff6e0d',
                                                marginBottom: '4px',
                                                letterSpacing: '1px'
                                            }}>
                                                NOUVELLE COMMANDE
                                            </div>
                                        )}
                                        <div style={notifMainText}>BUCK FRIED CHICKEN</div>
                                        <div style={{
                                            ...notifSubText,
                                            color: notif.status === 'delivered' ? '#666' : '#333'
                                        }}>
                                            COMMANDE : {notif.name}
                                        </div>
                                        <div style={{
                                            ...notifOrderDetails,
                                            color: notif.status === 'delivered' ? '#999' : '#ff6e0d'
                                        }}>
                                            {notif.order}
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </>
            ) : (
                <img src={currentLevelParam.image} style={bgStyle} alt="Kitchen" />
            )}

            {/* TOGGLE BUTTON */}
            {nextLevelParam && progressionPhase >= 4 && (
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

            {/* UPGRADE UI CENTERED */}
            {nextLevelParam && showUpgradeUI && progressionPhase >= 4 && (
                <div style={upgradeCardStyle}>
                    <button
                        onClick={() => {
                            if (cash >= nextLevelParam.price) {
                                upgradeKitchenLevel();
                                setShowUpgradeUI(false);
                            }
                        }}
                        style={{
                            ...previewFrameStyle,
                            border: 'none',
                            cursor: cash >= nextLevelParam.price ? 'pointer' : 'not-allowed',
                            padding: '8px',
                            background: '#fff',
                            display: 'block'
                        }}
                    >
                        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: '8px' }}>
                            <img
                                src={nextLevelParam.image}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    filter: cash < nextLevelParam.price ? 'grayscale(1) brightness(0.7)' : 'none'
                                }}
                                alt="Preview"
                            />
                            <div style={{
                                position: 'absolute',
                                main: 0,
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: cash >= nextLevelParam.price ? 'rgba(76, 175, 80, 0.9)' : 'rgba(0,0,0,0.7)',
                                color: 'white',
                                padding: '6px',
                                fontSize: '10px',
                                fontWeight: '900',
                                textAlign: 'center',
                                textTransform: 'uppercase'
                            }}>
                                {cash >= nextLevelParam.price ? 'COMPRER L\'AMÉLIORATION' : 'CASH INSUFFISANT'}
                            </div>
                            {cash < nextLevelParam.price && (
                                <div style={lockOverlay}>🔒 ${nextLevelParam.price}</div>
                            )}
                        </div>
                    </button>
                </div>
            )}

            {/* Staff */}
            {progressionPhase >= 3 && staffPositions.map(sp => {
                const s = staff.find(st => st.id === sp.id);
                if (!s) return null;

                return (
                    <div key={s.id} style={{
                        position: 'absolute',
                        left: `${sp.x}%`,
                        top: `${sp.y}%`,
                        transform: 'translate(-50%, -50%)',
                        transition: 'left 0.2s linear, top 0.2s linear',
                        fontSize: '38px',
                        zIndex: Math.floor(sp.y * 10),
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        pointerEvents: 'none',
                    }} className={isVibrating ? "vibrate-chef" : ""}>
                        {sp.bubble && <div style={speechBubble}>{sp.bubble}</div>}
                        <span style={chefEmoji}>👨‍🍳</span>
                        {s.status === 'working' && <div style={workIndicator}>PREPPING...</div>}
                    </div>
                );
            })}
        </div>
    );
};

// --- STYLES ---

const containerStyle = {
    position: 'absolute',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#333',
};

const bgStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
};

const chefEmoji = {
    filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.5))',
    cursor: 'default',
};

const speechBubble = {
    backgroundColor: '#fff',
    color: '#000',
    padding: '8px 14px',
    borderRadius: '12px',
    fontSize: '11px',
    marginBottom: '8px',
    boxShadow: '0 3px 8px rgba(0,0,0,0.3)',
    whiteSpace: 'pre-wrap',
    maxWidth: '120px',
    lineHeight: '1.2',
    position: 'relative',
    fontWeight: '900',
    border: '2px solid #ff6e0d',
    textAlign: 'center',
};

const workIndicator = {
    fontSize: '7px',
    backgroundColor: '#ff6e0d',
    color: '#fff',
    padding: '2px 6px',
    borderRadius: '6px',
    fontWeight: '900',
    marginTop: '4px',
    zIndex: 10,
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
};

const upgradeCardStyle = {
    position: 'absolute',
    top: '22%',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '15px'
};

const previewFrameStyle = {
    width: '240px',
    height: '150px',
    backgroundColor: 'white',
    padding: '8px',
    borderRadius: '16px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
    position: 'relative',
    transform: 'rotate(2deg)',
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

const mobileHudTopLeft = {
    position: 'absolute',
    top: '55px',
    left: '25px',
    zIndex: 300,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: '6px 12px',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)',
};

const mobileHudTopRight = {
    position: 'absolute',
    top: '55px',
    right: '25px',
    zIndex: 300,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: '6px 12px',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)',
};

const mobileHudLabel = {
    fontSize: '8px',
    fontWeight: '900',
    color: '#ff6e0d',
    letterSpacing: '1px',
    textTransform: 'uppercase',
};

const mobileHudValue = {
    fontSize: '18px',
    fontWeight: '900',
    color: '#fff',
    lineHeight: '1.2',
};

const notificationsStack = {
    position: 'absolute',
    top: '28%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '90%',
    height: '65%',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    padding: '10px 0',
    zIndex: 400,
    maskImage: 'linear-gradient(to bottom, transparent, black 5%, black 95%, transparent)',
};

const notificationPopup = {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    padding: '16px',
    zIndex: 500,
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    animation: 'notifSlideIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
};

const notifHeader = {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '8px',
    gap: '8px',
};

const uberIcon = {
    width: '32px',
    height: '32px',
    backgroundColor: '#000',
    color: '#fff',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '6px',
    textAlign: 'center',
    fontWeight: 'bold',
    lineHeight: '1.2',
};

const notifTitle = {
    fontSize: '12px',
    fontWeight: '600',
    color: '#333',
    flex: 1,
};

const notifTime = {
    fontSize: '10px',
    color: '#666',
};

const notifBody = {
    display: 'flex',
    flexDirection: 'column',
};

const notifMainText = {
    fontSize: '14px',
    fontWeight: '900',
    color: '#000',
    marginBottom: '2px',
};

const notifSubText = {
    fontSize: '12px',
    fontWeight: '400',
    color: '#333',
};

const notifOrderDetails = {
    fontSize: '14px',
    fontWeight: '700',
    color: '#ff6e0d',
    marginTop: '4px',
};

// Add global styles for animations
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
    @keyframes notifSlideIn {
        0% { transform: translateY(-50px); opacity: 0; }
        100% { transform: translateY(0); opacity: 1; }
    }
    .notifications-stack::-webkit-scrollbar {
        display: none;
    }
    .notifications-stack {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }
    `;
    document.head.appendChild(styleSheet);
}
