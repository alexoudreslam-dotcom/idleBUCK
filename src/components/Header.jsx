import React from 'react';
import { useGameStore } from '../store/gameStore';

export const Header = () => {
    const cash = useGameStore(state => state.cash);
    const rawStock = useGameStore(state => state.rawStock);
    const cookedStock = useGameStore(state => state.cookedStock);
    const cookedCapacity = useGameStore(state => state.cookedCapacity);
    const staffMorale = useGameStore(state => state.staffMorale);
    const oilQuality = useGameStore(state => state.oilQuality);
    const progressionPhase = useGameStore(state => state.progressionPhase);
    const totalCustomersServed = useGameStore(state => state.totalCustomersServed);
    const lifetimeEarnings = useGameStore(state => state.lifetimeEarnings);

    const [showSale, setShowSale] = React.useState(false);
    const prevServed = React.useRef(totalCustomersServed);

    React.useEffect(() => {
        if (totalCustomersServed > prevServed.current) {
            setShowSale(true);
            const timer = setTimeout(() => setShowSale(false), 1000);
            prevServed.current = totalCustomersServed;
            return () => clearTimeout(timer);
        }
    }, [totalCustomersServed]);

    // Calculate percentages for gauges
    const stockPct = Math.min(100, (rawStock / 100) * 100);
    const holdingPct = (progressionPhase === 0 ? totalCustomersServed : cookedStock) / cookedCapacity * 100;
    const moralePct = staffMorale;
    const oilPct = oilQuality;

    const getGaugeColor = (pct) => {
        if (pct <= 30) return '#ff4d4d';
        if (pct <= 60) return '#ffae42';
        return '#4caf50';
    };

    return (
        <header style={headerStyle}>
            {/* Dominant Cash Display */}
            <div style={cashContainer}>
                <div style={cashLabel}>CASH</div>
                <div style={{ position: 'relative' }}>
                    <div style={cashValue}>${cash.toLocaleString()}</div>
                    {showSale && (
                        <div style={saleIndicator}>+SALE!</div>
                    )}
                </div>
            </div>

            {/* Vertical Gauges */}
            <div style={gaugesContainer}>
                {/* Holding Gauge - Always Visible (Core Loop) */}
                <div style={gaugeColumn}>
                    <div style={gaugeTrack}>
                        <div style={{
                            ...gaugeFill,
                            height: `${holdingPct}%`,
                            backgroundColor: getGaugeColor(holdingPct)
                        }} />
                        <div style={gaugeLabel}>{progressionPhase < 1 ? 'COMMANDES' : 'HOLDING'}</div>
                        <div style={gaugeValue}>{progressionPhase === 0 ? totalCustomersServed : cookedStock}/{cookedCapacity}</div>
                    </div>
                </div>

                {/* Stock Gauge - Visible Phase 1+ */}
                {progressionPhase >= 1 && (
                    <div style={gaugeColumn}>
                        <div style={gaugeTrack}>
                            <div style={{
                                ...gaugeFill,
                                height: `${stockPct}%`,
                                backgroundColor: getGaugeColor(stockPct)
                            }} />
                            <div style={gaugeLabel}>RAW</div>
                            <div style={gaugeValue}>{rawStock}</div>
                        </div>
                    </div>
                )}

                {/* Morale Gauge - Visible Phase 4+ */}
                {progressionPhase >= 4 && (
                    <div style={gaugeColumn}>
                        <div style={gaugeTrack}>
                            <div style={{
                                ...gaugeFill,
                                height: `${moralePct}%`,
                                backgroundColor: getGaugeColor(moralePct)
                            }} />
                            <div style={gaugeLabel}>MORALE</div>
                            <div style={gaugeValue}>{staffMorale}%</div>
                        </div>
                    </div>
                )}

                {/* Oil Gauge - Visible Phase 4+ */}
                {progressionPhase >= 4 && (
                    <div style={gaugeColumn}>
                        <div style={gaugeTrack}>
                            <div style={{
                                ...gaugeFill,
                                height: `${oilPct}%`,
                                backgroundColor: getGaugeColor(oilPct)
                            }} />
                            <div style={gaugeLabel}>OIL</div>
                            <div style={gaugeValue}>{oilQuality}%</div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 20px',
    backgroundColor: '#fff',
    borderBottom: '2px solid #f0f0f0',
    gap: '20px',
    height: '80px',
};

const cashContainer = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    minWidth: '140px',
};

const cashLabel = {
    fontSize: '10px',
    fontWeight: '900',
    color: '#999',
    letterSpacing: '1px',
    marginBottom: '2px',
};

const cashValue = {
    fontSize: '32px',
    fontWeight: '900',
    color: '#ff6e0d',
    lineHeight: '1',
};

const gaugesContainer = {
    display: 'flex',
    gap: '12px',
    flex: 1,
    height: '100%',
    alignItems: 'stretch',
};

const gaugeColumn = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
};

const gaugeTrack = {
    position: 'relative',
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: '8px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'center',
    minWidth: '60px',
};

const gaugeFill = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    transition: 'height 0.3s ease, background-color 0.3s ease',
    borderRadius: '0 0 8px 8px',
};

const gaugeLabel = {
    position: 'relative',
    zIndex: 2,
    fontSize: '8px',
    fontWeight: '900',
    color: '#000',
    marginTop: '4px',
    letterSpacing: '0.5px',
};

const gaugeValue = {
    position: 'relative',
    zIndex: 2,
    fontSize: '12px',
    fontWeight: '900',
    color: '#000',
    marginBottom: '4px',
};

const saleIndicator = {
    position: 'absolute',
    right: '-40px',
    top: '0',
    fontSize: '14px',
    fontWeight: '900',
    color: '#4caf50',
    animation: 'salesPop 0.6s ease-out forwards',
};

// Keyframes
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes salesPop {
    0% { transform: translateY(0) scale(0.5); opacity: 0; }
    50% { transform: translateY(-10px) scale(1.2); opacity: 1; }
    100% { transform: translateY(-20px) scale(1); opacity: 0; }
}`;
document.head.appendChild(styleSheet);
