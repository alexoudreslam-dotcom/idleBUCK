import React from 'react';

const CLIENT_LIST = [
    "👩‍🦰", "🧑‍🦰", "👨🏾‍🦰", "👱🏾‍♀️", "👱🏾", "👱🏼‍♂️", "🧑🏻‍🦱", "🧑🏼", "👩🏽‍🦳", "🧑🏽‍🦲", "👨🏼‍🦲", "👨🏼‍🦳", "🧔🏻",
    "👵🏾", "👴🏾", "👳", "👮🏽‍♀️", "👷🏻‍♀️", "🕵🏻‍♀️", "👨🏻‍🎤", "🧑🏽‍🏭", "🧑🏼‍💻", "👨🏻‍🔬"
];

export const ClientSprite = ({ id, mood = 100, emoji: providedEmoji }) => {
    // Deterministic emoji based on ID or use provided emoji
    const emojiIndex = (typeof id === 'number' ? id : Math.floor(Math.random() * 1000)) % CLIENT_LIST.length;
    const emoji = providedEmoji || CLIENT_LIST[emojiIndex];

    const style = {
        fontSize: '32px',
        filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))',
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transition: 'all 0.5s ease',
        transform: mood < 30 ? 'rotate(-10deg)' : 'none', // Grumpy shake
    };

    const bubbleStyle = {
        position: 'absolute',
        top: '-15px',
        right: '-10px',
        fontSize: '12px',
        background: 'white',
        borderRadius: '50%',
        padding: '2px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        opacity: mood > 80 ? 1 : 0
    };

    return (
        <div style={style}>
            {emoji}
            {mood > 90 && <div style={bubbleStyle}>❤️</div>}
            {mood < 30 && <div style={bubbleStyle}>😡</div>}
        </div>
    );
};
