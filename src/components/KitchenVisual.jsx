import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { FloatingText } from './FloatingText';

export function KitchenVisual() {
    const totalCooked = useGameStore(state => state.totalTendersCooked);
    const totalSold = useGameStore(state => state.totalTendersSold);

    // Character States
    const [chefState, setChefState] = useState('idle');
    const [customers, setCustomers] = useState([
        { id: 1, type: 'guy', state: 'waiting' },
        { id: 2, type: 'girl', state: 'waiting' }
    ]);

    const prevCookedRef = useRef(totalCooked);
    const prevSoldRef = useRef(totalSold);

    // Watch for Fry
    useEffect(() => {
        if (totalCooked > prevCookedRef.current) {
            triggerChefAnimation();
            prevCookedRef.current = totalCooked;
        }
    }, [totalCooked]);

    // Watch for Sale (Customer leaves)
    useEffect(() => {
        if (totalSold > prevSoldRef.current) {
            triggerCustomerService();
            prevSoldRef.current = totalSold;
        }
    }, [totalSold]);

    const triggerChefAnimation = async () => {
        if (chefState !== 'idle') return;
        setChefState('working');
        await wait(500);
        setChefState('idle');
    };

    const triggerCustomerService = () => {
        // Pick a random customer to serve
        const waitingCustomers = customers.filter(c => c.state === 'waiting');
        if (waitingCustomers.length === 0) return;

        const customerToServe = waitingCustomers[0]; // Serve first in line

        // Update to 'leaving'
        setCustomers(prev => prev.map(c =>
            c.id === customerToServe.id ? { ...c, state: 'leaving' } : c
        ));

        // Wait then respawn
        setTimeout(() => {
            setCustomers(prev => prev.map(c =>
                c.id === customerToServe.id ? { ...c, state: 'waiting' } : c
            ));
        }, 1500);
    };

    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    return (
        <div style={containerStyle}>
            {/* Visual Effects Layer */}
            <FloatingText />

            {/* Floor: Checked Pattern */}
            <div style={floorStyle}>

                {/* --- ZONES --- */}

                {/* Top: Customer Area */}
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '35%', background: '#333', borderBottom: '4px solid #111' }}>
                    {/* Counter Desk */}
                    <div style={{ position: 'absolute', bottom: 0, width: '100%', height: '10px', background: '#5e4034' }}></div>

                    {/* Customers Grid */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', paddingTop: '10px' }}>
                        {customers.map(c => (
                            <div key={c.id} style={{
                                fontSize: '40px',
                                transition: 'all 0.5s',
                                opacity: c.state === 'leaving' ? 0 : 1,
                                transform: c.state === 'leaving' ? 'translateY(-20px)' : 'translateY(0)'
                            }}>
                                {c.type === 'guy' ? '🧔' : '👩‍🦰'}
                                {c.state === 'waiting' && <div style={bubbleStyle}>🍗</div>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Middle: Work Stations */}

                {/* Fryers */}
                <div style={{ ...stationStyle, top: '45%', left: '10%', background: '#444' }}>
                    🔥 FRYER
                </div>

                {/* Prep Table */}
                <div style={{ ...stationStyle, top: '45%', right: '10%', background: '#444' }}>
                    🥦 PREP
                </div>

                {/* Oil Filter Station */}
                <div style={{ ...stationStyle, top: '70%', left: '10%', background: '#222', border: '1px solid #444' }}>
                    🛢️ OIL
                </div>


                {/* --- CHARACTERS --- */}

                {/* CHEF */}
                <div style={{
                    ...chefStyle,
                    left: '50%',
                    top: '60%',
                    transform: `translate(-50%, -50%) scale(${chefState === 'working' ? 1.2 : 1})`,
                }}>
                    👨‍🍳
                </div>

            </div>
        </div>
    );
}

const containerStyle = {
    width: '100%',
    height: '100%',
    background: '#1a1a1a',
    position: 'relative',
    overflow: 'hidden',
    borderBottom: '4px solid #000'
};

const floorStyle = {
    width: '100%',
    height: '100%',
    position: 'relative',
    backgroundImage: 'radial-gradient(#2a2a2a 1px, transparent 1px)',
    backgroundSize: '20px 20px'
};

const stationStyle = {
    position: 'absolute',
    borderRadius: '8px',
    padding: '4px',
    color: '#aaa',
    fontSize: '10px',
    fontWeight: 'bold',
    textAlign: 'center',
    width: '25%',
    height: '20%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 0 rgba(0,0,0,0.5)'
};

const chefStyle = {
    position: 'absolute',
    fontSize: '48px',
    transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)', // Bouncy
    zIndex: 10,
    filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.5))'
};

const bubbleStyle = {
    position: 'absolute',
    top: '-15px',
    right: '-10px',
    fontSize: '16px',
    background: '#fff',
    borderRadius: '50%',
    padding: '2px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
};
