import React, { useState, useEffect, useRef } from 'react';
import Footer from '../../components/Footer';
import Navbar from '../../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft } from 'react-icons/fa';
import { file, send, supportpfp, WorkLogo } from '../../assets';
import { apiRequest } from '../../utils/api';
import { io } from 'socket.io-client';
import { API_URL } from '../../confiq';
import Loader from '../../components/Loader';

// SOCKET CONNECTION
const socket = io(API_URL, { transports: ["websocket"] });

const Support = () => {
    const navigate = useNavigate();
    const [conversationId, setConversationId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [input, setInput] = useState('');
    const chatRef = useRef();

    const savedUser = JSON.parse(localStorage.getItem("user"));
    const user = savedUser
        ? savedUser
        : {
            fullName: "John Doe",
            _id: "user_id_here",
            img_url: supportpfp,
            from: "user",
        };

    const token = localStorage.getItem('token');

    // scroll to latest message
    const scrollToBottom = () => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    };

    const getFileType = (file) => {
        if (file.type.startsWith('image/')) return 'image';
        if (file.type.startsWith('video/')) return 'video';
        return 'raw'; // e.g. pdf, docx, zip, etc.
    };


    // Initialize conversation
    useEffect(() => {
        const initConversation = async () => {
            try {
                const { ok, data } = await apiRequest('/help_feedback/check_convers', 'POST', {
                    receiver_name: 'Support Team',
                    receiver_img: WorkLogo,
                    receiver_id: null
                }, token);

                if (ok && data.status === 'ok') {
                    console.log("Conversation ID fetched:", data.conversation_id);
                    setConversationId(data.conversation_id);
                }
            } catch (err) {
                console.error("Error initializing conversation:", err);
            }
        };
        initConversation();
    }, [token]);

    // Fetch messages
    useEffect(() => {
        if (!conversationId) return;
        const fetchMessages = async () => {
            setLoading(true);
            try {
                const { ok, data } = await apiRequest('/help_feedback/get_messages', 'POST', { conversation_id: conversationId }, token);
                if (ok && data.status === 'ok') {
                    console.log("Fetched messages:", data.messages);
                    setMessages(data.messages);
                    scrollToBottom();
                }
            } catch (err) {
                console.error("Error fetching messages:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchMessages();
    }, [conversationId, token]);


    // Socket listeners
    useEffect(() => {
        if (!conversationId) return;

        socket.emit('join-room', { conversation_id: conversationId, user_id: user._id });

        socket.on(`receive-message-${conversationId}`, (data) => {
            console.log("Received socket message:", data);
            if (data.status === "ok") {
                setMessages(prev => [...prev, data.message]);
                scrollToBottom();
            }
        });

        socket.on(`receive-error-message-${token}`, (errMsg) => {
            console.warn("Socket error:", errMsg);
        });

        return () => {
            socket.off(`receive-message-${conversationId}`);
            socket.off(`receive-error-message-${token}`);
            socket.emit('leave-room', { conversation_id: conversationId, user_id: user._id });
        };
    }, [conversationId, user._id, token]);

    const handleFileUpload = async (selectedFile) => {
        if (!selectedFile || !conversationId) return;

        const formData = new FormData();
        formData.append('images', selectedFile);
        formData.append('receiver_id', "admin");
        formData.append('conversation_id', conversationId);
        formData.append('message', '📎 File sent');
        formData.append('other_username', 'Support Team');
        formData.append('other_user_img', WorkLogo);
        formData.append('msg_type', 'file');
        formData.append('msg_file_name', selectedFile.name);
        formData.append('resource_type', getFileType(selectedFile));

        try {
            const { ok, data } = await apiRequest(
                '/help_feedback/send_file',
                'POST',
                formData,
                token,
                true // ✅ tells apiRequest that it's FormData
            );

            console.log('📤 File upload response:', data);

            if (ok && data.status === 'ok') {
                console.log('✅ File sent:', data.message);
                setMessages((prev) => [...prev, data.message]);
                scrollToBottom();
            } else {
                console.error('❌ File upload failed:', data.msg);
            }
        } catch (err) {
            console.error('⚠️ Error uploading file:', err);
        }
    };

    // Send message
    const handleSendMessage = () => {
        if (!input.trim() || !conversationId) return;
        const messageObj = {
            token,
            conversation_id: conversationId,
            sender_name: user.fullname,
            sender_id: user._id,
            sender_img: user.img_url || supportpfp,
            receiver_id: "admin",
            message: input,
            msg_type: "text",
            to: "admin",
            timestamp: Date.now(),
        };


        console.log("Emitting help-feedback message:", messageObj);

        socket.emit('help-feedback', messageObj); // ✅ event name matches backend

        // Optimistic UI
        // setMessages(prev => [...prev, { ...messageObj }]);
        setInput('');
        scrollToBottom();
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSendMessage();
    };

    return (
        <div>
            <Navbar />
            <div className='p-4'>
                <div
                    onClick={() => navigate(-1)}
                    className='flex gap-2 top-2 left-4 text-black text-sm items-center cursor-pointer'>
                    <FaChevronLeft className='text-[8px]' />
                    <p>Back</p>
                </div>

                <h3 className='w-full text-center -mt-4 font-bold text-lg'>Customer Support</h3>

                {/* Chat Box */}
                <div className='mt-6 max-w-2xl mx-auto bg-white rounded-lg'>
                    <div
                        className='h-[70vh] p-2 overflow-y-auto space-y-6'
                        ref={chatRef}
                    >
                        {loading ? (
                            <Loader />
                        ) : messages.length === 0 ? (
                            <p className='text-center text-gray-500'>No messages yet</p>
                        ) : (
                            messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.sender_id === user._id ? 'justify-end' : 'justify-start'}`}>
                                    {msg.sender_id !== user._id && (
                                        <div className='bg-[#D8EBFF] p-2.5 h-fit rounded-full'>
                                            <img src={WorkLogo} alt="" />
                                        </div>
                                    )}
                                    <div
                                        className={`text-sm p-2 rounded-lg max-w-[70%] ${msg.sender_id === user._id ? 'bg-gray-200 text-black' : 'bg-[#0C67CD] text-white'
                                            }`}
                                    >
                                        {/* Render message content */}
                                        {msg.msg_type === 'file' && msg.img_urls?.length > 0 ? (
                                            <>
                                                {msg.resource_type === 'image' ? (
                                                    <img
                                                        src={msg.img_urls[0]}
                                                        alt="sent"
                                                        className="rounded-lg max-w-[200px] mb-1"
                                                    />
                                                ) : msg.resource_type === 'video' ? (
                                                    <video
                                                        controls
                                                        className="rounded-lg max-w-[200px] mb-1"
                                                    >
                                                        <source src={msg.img_urls[0]} type="video/mp4" />
                                                    </video>
                                                ) : (
                                                    <a
                                                        href={msg.img_urls[0]}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="underline text-xs text-blue-300 block mb-1"
                                                    >
                                                        📎 {msg.msg_file_name || 'Download file'}
                                                    </a>
                                                )}
                                            </>
                                        ) : (
                                            <p>{msg.message}</p>
                                        )}

                                        {/* Timestamp */}
                                        <p className="mt-1 text-xs opacity-50">
                                            {new Date(msg.timestamp || msg.createdAt).toLocaleTimeString([], {
                                                hour: 'numeric',
                                                minute: '2-digit',
                                                hour12: true,
                                            })}
                                        </p>
                                    </div>

                                    {msg.sender_id === user._id && (
                                        <img src={user.img_url || supportpfp} className='w-8 h-8 rounded-full' alt="" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Input */}
                    <div className='mt-4 flex items-center gap-2'>
                        <img src={user.img_url || supportpfp} className='w-8 h-8 rounded-full' alt="" />
                        <input
                            type='text'
                            placeholder='Type here...'
                            className='flex-1 border border-gray-300 p-2 rounded-lg outline-none'
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                        <button onClick={handleSendMessage}><img src={send} className='w-12' alt="" /></button>
                        <input
                            type="file"
                            id="fileInput"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e.target.files[0])}
                        />
                        <button onClick={() => document.getElementById('fileInput').click()}>
                            <img src={file} className="w-12" alt="file" />
                        </button>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Support;
