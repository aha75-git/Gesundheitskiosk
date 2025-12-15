import React from 'react';
import type {ChatMessage} from '../../types/chat/chat.ts';
import './MessageList.css';

interface MessageListProps {
    messages: ChatMessage[];
    isLoading: boolean;
    currentUserId: string;
}

const MessageList: React.FC<MessageListProps> = ({
                                                     messages,
                                                     isLoading,
                                                     currentUserId
                                                 }) => {
    const formatTime = (timestamp: Date) => {
        return new Date(timestamp).toLocaleTimeString('de-DE', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDate = (timestamp: Date) => {
        const date = new Date(timestamp);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Heute';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Gestern';
        } else {
            return date.toLocaleDateString('de-DE', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }
    };

    const groupMessagesByDate = () => {
        const groups: { [key: string]: ChatMessage[] } = {};

        messages.forEach(message => {
            const dateKey = formatDate(message.timestamp);
            if (!groups[dateKey]) {
                groups[dateKey] = [];
            }
            groups[dateKey].push(message);
        });

        return groups;
    };

    if (isLoading) {
        return (
            <div className="message-list loading">
                <div className="loading-spinner">
                    <i className="fas fa-spinner fa-spin"></i>
                    <p>Nachrichten werden geladen...</p>
                </div>
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="message-list empty">
                <div className="empty-state">
                    <i className="fas fa-comments"></i>
                    <h3>Noch keine Nachrichten</h3>
                    <p>Beginnen Sie die Konversation</p>
                </div>
            </div>
        );
    }

    const messageGroups = groupMessagesByDate();

    return (
        <div className="message-list">
            {Object.entries(messageGroups).map(([date, dateMessages]) => (
                <div key={date} className="message-date-group">
                    <div className="date-separator">
                        <span>{date}</span>
                    </div>
                    {dateMessages.map((message) => (
                        <div
                            key={message.id}
                            className={`message-item ${
                                message.senderId === currentUserId ? 'sent' : 'received'
                            }`}
                        >
                            <div className="message-content">
                                <div className="message-text">
                                    {message.content}
                                </div>
                                <div className="message-time">
                                    {formatTime(message.timestamp)}
                                    {message.senderId !== currentUserId && message.read && (
                                        <i className="fas fa-check-double read-indicator"></i>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
};

export default MessageList;