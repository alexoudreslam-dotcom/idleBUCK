import React from 'react';
import { useGameStore } from '../store/gameStore';
import { TICKETS } from '../data/gameData';

export const TicketRail = () => {
    const { activeTickets, processTicket, progressionPhase } = useGameStore();

    if (progressionPhase < 2) return null;

    return (
        <div style={railWrapper}>
            <div style={railContainer}>
                {/* Visual Rail Background */}
                <div style={railBg} />

                {/* Tickets Horizontal Scroll Container */}
                <div style={scrollContainer}>
                    {activeTickets.map((ticket, index) => {
                        const ticketDef = TICKETS.find(t => t.id === ticket.id);

                        // Status Colors
                        let statusColor = '#9e9e9e'; // Default Grey (Waiting)
                        let statusBg = '#f5f5f5';
                        if (ticket.status === 'prepping') {
                            statusColor = '#ff9800'; // Orange (Cooking)
                            statusBg = '#fff3e0';
                        }
                        if (ticket.status === 'missing_stock') {
                            statusColor = '#d32f2f'; // Red (Danger)
                            statusBg = '#ffebee';
                        }
                        if (ticket.speedBoost === 2) {
                            statusColor = '#ff5722'; // Deep Orange (Boost)
                            statusBg = '#fbe9e7';
                        }

                        return (
                            <div
                                key={ticket.instanceId}
                                className="ticket-card"
                                style={{
                                    ...ticketCard,
                                    backgroundColor: statusBg,
                                    borderTop: `4px solid ${statusColor}`,
                                    opacity: 0,
                                    animation: `slideIn 0.3s forwards ${index * 0.05}s`
                                }}
                                onClick={() => processTicket(ticket.instanceId)}
                            >
                                {/* Header */}
                                <div style={cardHeader}>
                                    <span style={ticketLabel}>{ticket.name}</span>
                                    <span style={{ fontSize: '10px' }}>#{String(ticket.instanceId).slice(-3)}</span>
                                </div>

                                {/* Body */}
                                <div style={cardBody}>
                                    <div style={priceTag}>${ticketDef?.reward}</div>
                                    {ticketDef?.chickenCost > 0 && (
                                        <div style={costTag}>🍗 -{ticketDef.chickenCost}</div>
                                    )}
                                </div>

                                {/* Progress Bar / Status */}
                                <div style={cardFooter}>
                                    {ticket.status === 'prepping' ? (
                                        <div style={progressContainer}>
                                            <div style={{
                                                ...progressBar,
                                                width: `${ticket.progress}%`,
                                                backgroundColor: statusColor
                                            }} />
                                        </div>
                                    ) : ticket.status === 'missing_stock' ? (
                                        <span style={{ ...statusText, color: statusColor, fontWeight: '900', animation: 'pulse 1s infinite' }}>NEED CHICKEN!</span>
                                    ) : (
                                        <span style={{ ...statusText, color: statusColor }}>EN ATTENTE...</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

const railWrapper = {
    backgroundColor: '#333',
    padding: '0',
    height: '140px', // Increased further
    overflow: 'hidden',
    borderBottom: '4px solid #1a1a1a',
};

const railContainer = {
    position: 'relative',
    height: '100%',
    width: '100%',
};

const railBg = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: '#263238', // Darker industrial background
    backgroundImage: 'linear-gradient(45deg, #263238 25%, #37474f 25%, #37474f 50%, #263238 50%, #263238 75%, #37474f 75%, #37474f 100%)',
    backgroundSize: '20px 20px',
    opacity: 0.5,
};

const scrollContainer = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    gap: '12px',
    overflowX: 'auto',
    overflowY: 'hidden',
    zIndex: 10,
    // Hide scrollbar but keep functionality
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
};

const ticketCard = {
    flexShrink: 0,
    width: '100px',
    height: '100px', // Increased from 85px
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    cursor: 'pointer',
    position: 'relative',
    transition: 'transform 0.1s, box-shadow 0.1s',
    overflow: 'hidden',
};

const cardHeader = {
    padding: '6px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(0,0,0,0.05)',
    color: '#555',
};

const ticketLabel = {
    fontSize: '8px', // Slightly smaller
    fontWeight: '900',
    textTransform: 'uppercase',
    lineHeight: '1.2',
    textAlign: 'left',
    maxWidth: '100%',
};

const cardBody = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '4px',
};

const priceTag = {
    fontSize: '16px',
    fontWeight: '900',
    color: '#2e7d32',
};

const costTag = {
    fontSize: '10px',
    fontWeight: 'bold',
    color: '#d84315',
    backgroundColor: 'rgba(216, 67, 21, 0.1)',
    padding: '1px 4px',
    borderRadius: '4px',
};

const cardFooter = {
    padding: '6px',
    backgroundColor: 'rgba(0,0,0,0.02)',
};

const progressContainer = {
    width: '100%',
    height: '6px',
    backgroundColor: '#e0e0e0',
    borderRadius: '3px',
    overflow: 'hidden',
};

const progressBar = {
    height: '100%',
    transition: 'width 0.2s linear',
};

const statusText = {
    fontSize: '8px',
    fontWeight: 'bold',
    display: 'block',
    textAlign: 'center',
};
