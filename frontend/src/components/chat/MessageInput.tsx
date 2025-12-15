import React, {useRef, useState} from 'react';
import './MessageInput.css';

interface MessageInputProps {
    onSendMessage: (content: string) => Promise<void>;
    disabled: boolean;
    placeholder: string;
}

const MessageInput: React.FC<MessageInputProps> = ({
                                                       onSendMessage,
                                                       disabled,
                                                       placeholder
                                                   }) => {
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
        // Auto-resize textarea
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleSendMessage = async () => {
        if (!message.trim() || disabled || isSending) return;

        setIsSending(true);
        try {
            await onSendMessage(message.trim());
            setMessage('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const handleAttachmentClick = () => {
        // File upload functionality
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,.pdf,.doc,.docx';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                // Handle file upload
                console.log('File selected:', file);
            }
        };
        input.click();
    };

    return (
        <div className="message-input-container">
            <div className="input-tools">
                <button
                    className="tool-button"
                    onClick={handleAttachmentClick}
                    disabled={disabled}
                    type="button"
                >
                    <i className="fas fa-paperclip"></i>
                </button>
                <button className="tool-button" disabled={disabled} type="button">
                    <i className="fas fa-smile"></i>
                </button>
            </div>

            <div className="input-wrapper">
                <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyPress}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="message-textarea"
                    rows={1}
                />
                <button
                    className="send-button"
                    onClick={handleSendMessage}
                    disabled={!message.trim() || disabled || isSending}
                    type="button"
                >
                    {isSending ? (
                        <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                        <i className="fas fa-paper-plane"></i>
                    )}
                </button>
            </div>

            <button className="voice-button" disabled={disabled} type="button">
                <i className="fas fa-microphone"></i>
            </button>
        </div>
    );
};

export default MessageInput;