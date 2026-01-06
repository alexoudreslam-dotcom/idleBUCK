import React from 'react';
import { RetroButton } from './RetroButton';

export const OnboardingPopup = ({ title, message, buttonText, onConfirm }) => {
    return (
        <div style={overlayStyle}>
            <div style={modalStyle}>
                <div style={contentStyle}>
                    <h2 style={titleStyle}>{title}</h2>
                    <p style={messageStyle}>{message}</p>

                    <div style={buttonWrapper}>
                        <RetroButton
                            onClick={onConfirm}
                            label={buttonText}
                            icon="🔥"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '20px',
    backdropFilter: 'blur(5px)',
};

const modalStyle = {
    backgroundColor: '#fff',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '320px',
    overflow: 'hidden',
    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
    border: '4px solid #ff6e0d',
};

const contentStyle = {
    padding: '30px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '15px',
};

const titleStyle = {
    fontSize: '24px',
    fontWeight: '900',
    color: '#1a1a1a',
    margin: 0,
    textTransform: 'uppercase',
};

const messageStyle = {
    fontSize: '16px',
    color: '#666',
    margin: 0,
    lineHeight: '1.4',
    fontWeight: '500',
};

const buttonWrapper = {
    width: '100%',
    marginTop: '10px',
};
