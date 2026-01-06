import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { UPGRADES } from '../data/gameData';
import { RetroButton } from './RetroButton';
import { ProgressionGoal } from './ProgressionGoal';

export const ControlPanel = () => {
    const {
        manualFry,
        cash, upgrades,
        staff, chapter,
        reset, progressionPhase,
        phase0Notifications, phase0DeliveryStatus
    } = useGameStore();

    const [activeTab, setActiveTab] = useState('stock'); // 'stock' | 'prod' | 'moral'
    const [unlockMsg, setUnlockMsg] = useState(null);

    // Auto-switch tab if current one is locked
    React.useEffect(() => {
        if (progressionPhase < 2 && activeTab === 'prod') setActiveTab('stock');
        if (progressionPhase < 3 && activeTab === 'moral') setActiveTab('stock');

        // Unlock Notification
        if (progressionPhase > 0) {
            const msgs = [
                "",
                "📦 SHOP DÉBLOQUÉ !",
                "⚡ COMMANDES & AMÉLIORATIONS DISPONIBLES !",
                "👨‍🍳 ÉQUIPE DÉBLOQUÉE !",
                "📊 MANAGEMENT DÉBLOQUÉ !",
                "🚀 EN ROUTE VERS LE CHAPITRE 2 !"
            ];
            setUnlockMsg(msgs[progressionPhase]);
            const timer = setTimeout(() => setUnlockMsg(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [progressionPhase]);

    // Category Mapping
    const getCategory = (effectType) => {
        switch (effectType) {
            case 'stock_refill':
            case 'oil_quality':
            case 'storage_capacity':
                return 'stock';
            case 'holding_capacity':
            case 'instant_cash':
            case 'hire_chef':
            case 'hire_staff':
                return 'prod';
            case 'morale_boost':
                return 'moral';
            default:
                return 'stock';
        }
    };

    const getAffordableCount = (category) => {
        return UPGRADES.filter(u => {
            if (getCategory(u.effectType) !== category) return false;
            const usageCount = upgrades[u.id] || 0;
            let currentPrice = u.price;
            if (u.repeatable) {
                currentPrice = Math.floor(u.basePrice * Math.pow(u.costMultiplier, usageCount));
            }
            if (cash < currentPrice) return false;

            // Limit checks
            if (u.effectType === 'hire_chef') {
                const chefName = u.name.replace('CHEF ', '').replace('COMMIS ', '');
                if (staff.some(s => s.name === chefName)) return false;
            }
            if (!u.repeatable && usageCount > 0) return false;

            if (u.effectType === 'stock_refill') {
                const maxRaw = useGameStore.getState().rawCapacity;
                const currentRaw = useGameStore.getState().rawStock;
                if (currentRaw >= maxRaw) return false;
            }

            return true;
        }).length;
    };

    const counts = {
        stock: getAffordableCount('stock'),
        prod: getAffordableCount('prod'),
        moral: getAffordableCount('moral')
    };

    const filteredUpgrades = UPGRADES
        .filter(u => getCategory(u.effectType) === activeTab)
        .sort((a, b) => {
            const getPrice = (u) => {
                if (u.repeatable) {
                    const level = upgrades[u.id] || 0;
                    return Math.floor(u.basePrice * Math.pow(u.costMultiplier, level));
                }
                return u.price;
            };
            return getPrice(a) - getPrice(b);
        });

    return (
        <div style={containerStyle}>
            {/* Manual Action Button */}
            <div style={{ padding: '0 12px', marginBottom: '12px' }}>
                <RetroButton
                    onClick={manualFry}
                    disabled={progressionPhase === 0 && (phase0DeliveryStatus !== 'waiting' || !phase0Notifications.some(n => n.status === 'waiting'))}
                    label={
                        progressionPhase === 0 ? (
                            phase0DeliveryStatus === 'delivering' ? 'LIVRAISON...' :
                                phase0DeliveryStatus === 'delivered' ? 'COMMANDE LIVRÉE !' :
                                    phase0Notifications.some(n => n.status === 'waiting') ? 'CUIRE LE POULET !' : 'EN ATTENTE...'
                        ) : 'FRY NOW'
                    }
                    icon={
                        progressionPhase === 0 ? (
                            phase0DeliveryStatus === 'delivering' ? '🚚' :
                                phase0DeliveryStatus === 'delivered' ? '✅' :
                                    '🔥'
                        ) : '🔥'
                    }
                />
            </div>

            {unlockMsg && (
                <div style={unlockBannerStyle}>
                    {unlockMsg}
                </div>
            )}

            <ProgressionGoal />

            {/* Shop Tabs - Gliding Pill Design */}
            {progressionPhase >= 1 && (
                <div className="tabs-glider-container">
                    <div className="tabs">
                        <input
                            type="radio"
                            id="radio-1"
                            name="tabs"
                            checked={activeTab === 'stock'}
                            onChange={() => setActiveTab('stock')}
                        />
                        <label className="tab" htmlFor="radio-1">
                            📦 STOCK {counts.stock > 0 && <span className="notification">{counts.stock}</span>}
                        </label>

                        {progressionPhase >= 2 && (
                            <>
                                <input
                                    type="radio"
                                    id="radio-2"
                                    name="tabs"
                                    checked={activeTab === 'prod'}
                                    onChange={() => setActiveTab('prod')}
                                />
                                <label className="tab" htmlFor="radio-2">
                                    ⚡ PROD {counts.prod > 0 && <span className="notification">{counts.prod}</span>}
                                </label>
                            </>
                        )}

                        {progressionPhase >= 3 && (
                            <>
                                <input
                                    type="radio"
                                    id="radio-3"
                                    name="tabs"
                                    checked={activeTab === 'moral'}
                                    onChange={() => setActiveTab('moral')}
                                />
                                <label className="tab" htmlFor="radio-3">
                                    💖 MORAL {counts.moral > 0 && <span className="notification">{counts.moral}</span>}
                                </label>
                            </>
                        )}

                        <span
                            className="glider"
                            style={{
                                width: progressionPhase >= 3 ? 'calc(100% / 3 - 8px / 3)' : (progressionPhase >= 2 ? 'calc(100% / 2 - 4px)' : 'calc(100% - 8px)'),
                                transform: activeTab === 'stock' ? 'translateX(0)' : (activeTab === 'prod' ? 'translateX(100%)' : 'translateX(200%)')
                            }}
                        ></span>
                    </div>
                </div>
            )}

            <style>{`
                .tabs-glider-container {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 4px 0;
                    flex: 0 0 auto;
                }
                .tabs {
                    display: flex;
                    position: relative;
                    background-color: #f0f0f0;
                    padding: 4px;
                    border-radius: 99px;
                    width: 100%;
                }
                .tabs * {
                    z-index: 2;
                }
                input[type="radio"] {
                    display: none;
                }
                .tab {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 32px;
                    flex: 1;
                    font-size: 9px;
                    font-weight: 900;
                    border-radius: 99px;
                    cursor: pointer;
                    transition: all 0.2s ease-in;
                    color: #666;
                    text-transform: uppercase;
                    gap: 4px;
                }
                .notification {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 14px;
                    height: 14px;
                    font-size: 8px;
                    border-radius: 50%;
                    background-color: #ddd;
                    color: #666;
                    transition: 0.15s ease-in;
                    margin-left: 2px;
                }
                input[type="radio"]:checked + .tab {
                    color: #fff;
                }
                input[type="radio"]:checked + .tab .notification {
                    background-color: rgba(255,255,255,0.3);
                    color: #fff;
                }
                
                input[id="radio-1"]:checked ~ .glider { transform: translateX(0); }
                input[id="radio-2"]:checked ~ .glider { transform: translateX(100%); }
                input[id="radio-3"]:checked ~ .glider { transform: translateX(200%); }

                .glider {
                    position: absolute;
                    display: flex;
                    height: 32px;
                    width: calc(100% / 3 - 8px / 3);
                    background-color: #ff6e0d;
                    z-index: 1;
                    border-radius: 99px;
                    transition: 0.25s ease-out;
                    box-shadow: 0 2px 8px rgba(255, 110, 13, 0.3);
                }

                @media (max-width: 400px) {
                    .tab { font-size: 7.5px; }
                }
            `}</style>

            {/* Fixed Height Scrollable Shop */}
            {progressionPhase >= 1 && (
                <div style={shopScroll}>
                    {filteredUpgrades.map((upg) => {
                        const usageCount = upgrades[upg.id] || 0;

                        // Dynamic Price Calculation
                        let currentPrice = upg.price;
                        if (upg.repeatable) {
                            currentPrice = Math.floor(upg.basePrice * Math.pow(upg.costMultiplier, usageCount));
                        }

                        const canAfford = cash >= currentPrice;

                        // Specific Checks
                        const isChef = upg.effectType === 'hire_chef';
                        const chefName = isChef ? upg.name.replace('CHEF ', '').replace('COMMIS ', '') : null;
                        const isHired = isChef && staff.some(s => s.name === chefName);
                        const isBoughtOneTime = !upg.repeatable && usageCount > 0 && !isChef; // For non-repeatable upgrades

                        let isDisabled = !canAfford || (isChef && isHired) || isBoughtOneTime;

                        if (upg.effectType === 'stock_refill') {
                            // Check if stock full
                            const maxRaw = useGameStore.getState().rawCapacity;
                            const currentRaw = useGameStore.getState().rawStock;
                            if (currentRaw >= maxRaw) isDisabled = true;
                        }

                        return (
                            <button
                                key={upg.id}
                                disabled={isDisabled}
                                onClick={() => {
                                    if (!isDisabled) {
                                        useGameStore.getState().buyUpgrade(upg.id);
                                    }
                                }}
                                style={{
                                    ...upgradeCard,
                                    opacity: isDisabled ? 0.5 : 1,
                                    backgroundColor: isHired || isBoughtOneTime ? '#e0e0e0' : (canAfford ? '#fff8f2' : '#f5f5f5'),
                                    border: isHired || isBoughtOneTime ? '1px solid #999' : (canAfford ? '2px solid #ff6e0d' : '1px solid #ddd'),
                                    cursor: isDisabled ? 'not-allowed' : 'pointer'
                                }}
                            >
                                <span style={upgIcon}>{isHired || isBoughtOneTime ? '✅' : upg.icon}</span>
                                <div style={upgInfo}>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={upgName}>{upg.name}</span>
                                        {upg.repeatable && (
                                            <span style={{ fontSize: '8px', color: '#666' }}>
                                                {upg.effectType === 'stock_refill' ? `+${upg.value} UNITÉS` : `Niveau ${usageCount + 1} (+${upg.value})`}
                                            </span>
                                        )}
                                    </div>

                                    <span style={{
                                        ...upgPrice,
                                        color: currentPrice === 0 ? '#4caf50' : (canAfford ? '#4caf50' : '#666'),
                                        textDecoration: isHired || isBoughtOneTime ? 'line-through' : 'none'
                                    }}>
                                        {isHired || isBoughtOneTime ? 'ACQUIS' : (currentPrice === 0 ? 'GRATUIT' : `$${currentPrice}`)}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Bottom Status */}
            <div style={bottomInfo}>
                <span style={chapterText}>
                    {chapter === 1 ? 'CHAPTER 1 - BUILD THE LEGACY' : 'CHAPTER 2 - DARK KITCHEN RISES'}
                </span>
                <span onClick={() => { if (confirm('Reset?')) reset() }} style={resetText}>Reset</span>
            </div>
        </div>
    );
};

const containerStyle = {
    flex: '0 0 auto',
    height: '420px', // Slightly larger for goal
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#fff',
    padding: '12px',
    gap: '8px',
    borderTop: '5px solid #ff6e0d',
};

const unlockBannerStyle = {
    backgroundColor: '#ff6e0d',
    color: '#fff',
    padding: '8px',
    borderRadius: '8px',
    fontSize: '10px',
    fontWeight: '900',
    textAlign: 'center',
    animation: 'pulseUnlock 1s infinite alternate',
    boxShadow: '0 4px 10px rgba(255, 110, 13, 0.4)',
};

// Add keyframes
if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes pulseUnlock {
            from { transform: scale(1); }
            to { transform: scale(1.02); background-color: #ff8533; }
        }
    `;
    document.head.appendChild(style);
}

const shopScroll = {
    flex: '1 1 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    overflowY: 'auto',
    padding: '4px',
    minHeight: 0,
    border: '1px solid #eee',
    borderRadius: '0 0 8px 8px',
};

const upgradeCard = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    padding: '8px 10px',
    borderRadius: '10px',
    gap: '10px',
    textAlign: 'left',
    transition: 'all 0.1s',
    flex: '0 0 auto',
};

const upgIcon = { fontSize: '18px' };
const upgInfo = { display: 'flex', justifyContent: 'space-between', flex: 1, alignItems: 'center' };
const upgName = { fontSize: '14px', fontWeight: '900', color: '#1a1a1a', lineHeight: '1.2' };
const upgPrice = { fontSize: '10px', fontWeight: '900' };

const usageCounter = {
    position: 'absolute',
    bottom: '4px',
    right: '6px',
    fontSize: '8px',
    fontWeight: '900',
    color: '#ff6e0d',
    backgroundColor: '#fff',
    padding: '1px 4px',
    borderRadius: '4px',
    border: '1px solid #ff6e0d',
};

const bottomInfo = {
    flex: '0 0 auto',
    paddingTop: '8px',
    borderTop: '1px solid #eee',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
};

const chapterText = { fontSize: '8px', fontWeight: '900', color: '#999', letterSpacing: '0.5px' };
const resetText = { fontSize: '8px', color: '#ddd', cursor: 'pointer' };
