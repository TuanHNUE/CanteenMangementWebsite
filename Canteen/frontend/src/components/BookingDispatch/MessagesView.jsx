import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Row, Col, Input, Button, Badge } from 'reactstrap';
import mockDispatchService, { DRIVER_STATUS } from '../../services/mockDispatchService';
import { useToast } from '../Common/ToastNotification';
import './MessagesView.scss';

const MessagesView = () => {
    const [drivers, setDrivers] = useState([]);
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);
    const { toast } = useToast();

    useEffect(() => {
        loadDrivers();
        loadMessages();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadDrivers = async () => {
        try {
            const data = await mockDispatchService.getAllDrivers();
            setDrivers(data);
            if (data.length > 0 && !selectedDriver) {
                setSelectedDriver(data[0]);
            }
        } catch (error) {
            console.error('Error loading drivers:', error);
        }
    };

    const loadMessages = async () => {
        try {
            const data = await mockDispatchService.getAllMessages();
            setMessages(data);
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleDriverSelect = (driver) => {
        setSelectedDriver(driver);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim() || !selectedDriver) return;

        try {
            await mockDispatchService.sendMessage('dispatcher', selectedDriver.id, newMessage.trim());
            toast.success('Đã gửi tin nhắn');
            setNewMessage('');
            await loadMessages();
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Không thể gửi tin nhắn');
        }
    };

    const getDriverMessages = () => {
        if (!selectedDriver) return [];
        return messages.filter(m =>
            (m.from === 'dispatcher' && m.to === selectedDriver.id) ||
            (m.from === selectedDriver.id && m.to === 'dispatcher')
        );
    };

    const getDriverStatus = (driver) => {
        if (driver.status === DRIVER_STATUS.AVAILABLE && driver.onDuty) {
            return { label: 'Online', color: 'success', icon: 'ri-checkbox-circle-fill' };
        } else if (driver.status === DRIVER_STATUS.BUSY) {
            return { label: 'Bận', color: 'warning', icon: 'ri-time-fill' };
        } else {
            return { label: 'Offline', color: 'secondary', icon: 'ri-checkbox-blank-circle-fill' };
        }
    };

    const formatMessageTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'Vừa xong';
        if (diff < 3600000) return `${Math.floor(diff / 60000)} phút trước`;
        if (diff < 86400000) return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    };

    const driverMessages = getDriverMessages();

    return (
        <div className="messages-view">
            <Row className="h-100">
                <Col md={4} className="driver-list-col">
                    <div className="driver-list">
                        <div className="list-header">
                            <h5>
                                <i className="ri-message-3-line me-2"></i>
                                Tài xế
                            </h5>
                            <Badge color="primary">{drivers.length}</Badge>
                        </div>

                        <div className="driver-items">
                            {drivers.map((driver) => {
                                const status = getDriverStatus(driver);
                                const isActive = selectedDriver?.id === driver.id;

                                return (
                                    <div
                                        key={driver.id}
                                        className={`driver-item ${isActive ? 'active' : ''}`}
                                        onClick={() => handleDriverSelect(driver)}
                                    >
                                        <div className="driver-avatar">
                                            <i className="ri-user-line"></i>
                                            <span className={`status-dot ${status.color}`}></span>
                                        </div>

                                        <div className="driver-info">
                                            <h6>{driver.name}</h6>
                                            <div className="driver-meta">
                                                <i className={status.icon}></i>
                                                <span>{status.label}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </Col>

                <Col md={8} className="chat-area-col">
                    {selectedDriver ? (
                        <div className="chat-area">
                            <div className="chat-header">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="driver-avatar large">
                                        <i className="ri-user-line"></i>
                                    </div>
                                    <div>
                                        <h5>{selectedDriver.name}</h5>
                                        <div className="driver-details">
                                            <span>
                                                <i className="ri-phone-line me-1"></i>
                                                {selectedDriver.phone}
                                            </span>
                                            <span className="ms-3">
                                                <i className="ri-star-fill me-1"></i>
                                                {selectedDriver.rating}
                                            </span>
                                            <span className="ms-3">
                                                <i className="ri-checkbox-circle-line me-1"></i>
                                                {selectedDriver.completedTrips} chuyến
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="chat-messages">
                                {driverMessages.length === 0 ? (
                                    <div className="empty-chat">
                                        <i className="ri-chat-3-line"></i>
                                        <p>Chưa có tin nhắn nào</p>
                                        <small>Gửi tin nhắn đầu tiên cho tài xế</small>
                                    </div>
                                ) : (
                                    <>
                                        {driverMessages.map((msg) => (
                                            <div
                                                key={msg.id}
                                                className={`message ${msg.from === 'dispatcher' ? 'sent' : 'received'}`}
                                            >
                                                <div className="message-bubble">
                                                    <p>{msg.content}</p>
                                                    <small>{formatMessageTime(msg.timestamp)}</small>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </>
                                )}
                            </div>

                            <div className="chat-input">
                                <form onSubmit={handleSendMessage} className="d-flex gap-2">
                                    <Input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Nhập tin nhắn..."
                                        className="message-input"
                                    />
                                    <Button color="primary" type="submit" disabled={!newMessage.trim()}>
                                        <i className="ri-send-plane-fill"></i>
                                    </Button>
                                </form>
                            </div>
                        </div>
                    ) : (
                        <div className="no-driver-selected">
                            <i className="ri-message-3-line"></i>
                            <p>Chọn tài xế để bắt đầu trò chuyện</p>
                        </div>
                    )}
                </Col>
            </Row>
        </div>
    );
};

export default MessagesView;
