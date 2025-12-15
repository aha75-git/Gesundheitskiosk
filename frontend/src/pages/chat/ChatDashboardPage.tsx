import React, { useState, useEffect } from 'react';
import { useAuth } from '../../api/AuthContext.tsx';
import AdvisorChatInterface from '../../components/chat/AdvisorChatInterface.tsx';
import { chatService } from '../../services/chatService.ts';
import type {ChatSession, Advisor} from '../../types/chat/chat.ts';
import ChatSessionList from '../../components/chat/ChatSessionList.tsx';
import AdvisorList from '../../components/chat/AdvisorList.tsx';
import './ChatDashboardPage.css';
import { useNavigate } from "react-router-dom";

const ChatDashboardPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeView, setActiveView] = useState<'sessions' | 'advisors'>('sessions');
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [advisors, setAdvisors] = useState<Advisor[]>([]);
    const [selectedAdvisor, setSelectedAdvisor] = useState<Advisor | null>(null);
    const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        loadInitialData();
    }, [user, navigate]);

    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            const [sessionsData, advisorsData] = await Promise.all([
                chatService.getChatSessions(),
                chatService.getAvailableAdvisors()
            ]);
            setSessions(sessionsData);
            setAdvisors(advisorsData);
        } catch (error) {
            console.error('Error loading chat data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectAdvisor = (advisor: Advisor) => {
        setSelectedAdvisor(advisor);
        setMobileSidebarOpen(false);

        // Prüfen ob bereits eine Session existiert
        const existingSession = sessions.find(s => s.advisorId === advisor.id);
        if (existingSession) {
            setSelectedSession(existingSession);
        } else {
            // Neue Session erstellen
            const newSession: ChatSession = {
                id: `session-${advisor.id}`,
                advisorId: advisor.id,
                advisorName: advisor.name,
                lastMessage: 'Neue Konversation gestartet',
                lastMessageTime: new Date(),
                unreadCount: 0,
                isOnline: advisor.isOnline
            };
            setSelectedSession(newSession);
        }
    };

    const handleSelectSession = (session: ChatSession) => {
        const advisor = advisors.find(a => a.id === session.advisorId);
        if (advisor) {
            setSelectedAdvisor(advisor);
            setSelectedSession(session);
            setMobileSidebarOpen(false);
        }
    };

    const handleBackToSessions = () => {
        setSelectedAdvisor(null);
        setSelectedSession(null);
        loadInitialData();
    };

    if (isLoading) {
        return (
            <div className="chat-dashboard loading">
                <div className="loading-container">
                    <i className="fas fa-comments fa-spin"></i>
                    <p>Lade Nachrichten...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="chat-dashboard">
            <div className="chat-container">
                {/* Mobile Toggle Button */}
                <button
                    className="mobile-sidebar-toggle"
                    onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                >
                    <i className="fas fa-bars"></i>
                </button>

                {/* Sidebar */}
                <div className={`chat-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
                    <div className="sidebar-header">
                        <div className="header-top">
                            <h1>Nachrichten</h1>
                            <button
                                className="mobile-close"
                                onClick={() => setMobileSidebarOpen(false)}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <div className="view-tabs">
                            <button
                                className={`tab ${activeView === 'sessions' ? 'active' : ''}`}
                                onClick={() => setActiveView('sessions')}
                            >
                                <i className="fas fa-comments"></i>
                                <span>Chats</span>
                            </button>
                            <button
                                className={`tab ${activeView === 'advisors' ? 'active' : ''}`}
                                onClick={() => setActiveView('advisors')}
                            >
                                <i className="fas fa-user-md"></i>
                                <span>Berater</span>
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="search-container">
                            <i className="fas fa-search"></i>
                            <input
                                type="text"
                                placeholder="Suchen..."
                                className="search-input"
                            />
                        </div>
                    </div>

                    <div className="sidebar-content">
                        {activeView === 'sessions' ? (
                            <ChatSessionList
                                sessions={sessions}
                                onSelectSession={handleSelectSession}
                            />
                        ) : (
                            <AdvisorList
                                advisors={advisors}
                                onSelectAdvisor={handleSelectAdvisor}
                            />
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className="chat-main">
                    {selectedAdvisor && selectedSession ? (
                        <AdvisorChatInterface
                            advisor={selectedAdvisor}
                            session={selectedSession}
                            onBack={handleBackToSessions}
                            onMobileMenuToggle={() => setMobileSidebarOpen(true)}
                        />
                    ) : (
                        <div className="chat-welcome">
                            <div className="welcome-content">
                                <i className="fas fa-comments"></i>
                                <h2>Willkommen im Chat</h2>
                                <p>
                                    {activeView === 'sessions'
                                        ? 'Wählen Sie eine Konversation aus oder starten Sie einen neuen Chat mit einem Berater.'
                                        : 'Wählen Sie einen Berater für die Kommunikation aus.'
                                    }
                                </p>
                                <button
                                    className="start-chat-btn"
                                    onClick={() => setActiveView('advisors')}
                                >
                                    <i className="fas fa-plus"></i>
                                    Neuen Chat starten
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatDashboardPage;