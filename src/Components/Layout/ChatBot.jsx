import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Send,
  User,
  Bot,
  PlusCircle,
  Smile,
  Search,
  Image as ImageIcon,
  FileText,
  X,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import axios from "axios";
import "./ChatBot.css";

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [activeCollege, setActiveCollege] = useState(null);

  const fileInputRef = useRef(null);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const isManager = role === "manager";

  const headers = useMemo(() => {
    return {
      Authorization: `Bearer ${token}`,
    };
  }, [token]);

  // Fetch messages
  const fetchMessages = async (collegeId) => {
    try {
      const res = await axios.get(
        `https://qualefai.runasp.net/api/Chat/${collegeId}/messages`,
        { headers },
      );

      const currentUserType = localStorage.getItem("userType");

      const fetched = res.data.map((msg) => {
        const isImage =
          msg.filePath && /\.(jpg|jpeg|png|gif|webp)$/i.test(msg.filePath);

        return {
          id: msg.id,
          sender: msg.senderType === currentUserType ? "user" : "bot",
          text: msg.content ?? "",
          type: isImage ? "image" : msg.filePath ? "file" : "text",
          fileUrl: msg.filePath
            ? msg.filePath.startsWith("http")
              ? msg.filePath
              : `https://qualefai.runasp.net${msg.filePath}`
            : null,
          sentAt: msg.sentAt,
          isRead: msg.isRead,
        };
      });

      setMessages(fetched);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch colleges
  useEffect(() => {
    const fetchCollegesAndMessages = async () => {
      try {
        const res = await axios.get(
          "https://qualefai.runasp.net/api/Chat/colleges",
          { headers },
        );

        if (res.data.length > 0) {
          setActiveCollege(res.data[0]);
          fetchMessages(res.data[0].collegeId);
        } else {
          setMessages([
            {
              id: 1,
              sender: "bot",
              text: "مرحباً! لا توجد جهات اتصال متاحة حالياً للمراسلة.",
              type: "text",
            },
          ]);
        }
      } catch (error) {
        console.error("Error fetching colleges", error);

        setMessages([
          {
            id: 1,
            sender: "bot",
            text: "مرحباً، كيف يمكنني مساعدتك؟",
            type: "text",
          },
        ]);
      }
    };

    fetchCollegesAndMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headers]);

  // Send message
  const handleSend = async () => {
    if (!inputValue.trim() || !activeCollege) return;

    const collegeId = activeCollege.collegeId;

    const formData = new FormData();
    formData.append("Content", inputValue);
    formData.append("CollegeId", collegeId);

    // المدير فقط هو اللي بيبعت ReceiverId
    if (isManager && activeCollege.receiverId) {
      formData.append("ReceiverId", activeCollege.receiverId);
    }

    try {
      await axios.post("https://qualefai.runasp.net/api/Chat/send", formData, {
        headers: {
          ...headers,
          "Content-Type": "multipart/form-data",
        },
      });

      setInputValue("");
      fetchMessages(collegeId);
    } catch (err) {
      console.log(err);
    }
  };

  const onEmojiClick = (emojiObject) => {
    setInputValue((prevInput) => prevInput + emojiObject.emoji);
  };

  // Upload file
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeCollege) return;

    const fileUrl = URL.createObjectURL(file);

    const newMessage = {
      id: messages.length + 1,
      sender: "user",
      text: file.name,
      fileUrl,
      type: file.type.startsWith("image/") ? "image" : "file",
    };

    setMessages((prev) => [...prev, newMessage]);
    setShowAttachMenu(false);

    try {
      const formData = new FormData();

      formData.append("Content", file.name);
      formData.append("file", file);

      const collegeId = activeCollege.collegeId;

      formData.append("CollegeId", collegeId);

      // المدير فقط هو اللي بيبعت ReceiverId
      if (isManager && activeCollege.receiverId) {
        formData.append("ReceiverId", activeCollege.receiverId);
      }

      await axios.post("https://qualefai.runasp.net/api/Chat/send", formData, {
        headers: {
          ...headers,
          "Content-Type": "multipart/form-data",
        },
      });

      fetchMessages(collegeId);
    } catch (error) {
      console.error("Error uploading file", error);
    }
  };
  return (
    <div className="main-container" dir="rtl">
      <div className="page-header">
        <h1>مساعدة</h1>
        <p>
          نحن نقدم دعمًا موثوقًا وحلولًا مخصصة لضمان حل مشكلاتك بسرعة وكفاءة.
        </p>
      </div>

      <div className="chat-interface">
        <div className="chat-header">
          <span>
            {activeCollege
              ? activeCollege?.collegeName || "فريق الدعم"
              : "فريق الدعم"}
          </span>
        </div>

        <div className="messages-area">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-row ${msg.sender === "user" ? "user-row" : "bot-row"}`}
            >
              <div className="avatar">
                {msg.sender === "user" ? <User size={20} /> : <Bot size={20} />}
              </div>

              <div className="message-bubble">
                {msg.type === "image" ? (
                  <div className="image-preview">
                    <img src={msg.fileUrl} alt="uploaded" />
                  </div>
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="input-area">
          {showEmojiPicker && (
            <div className="emoji-picker-wrapper">
              <div className="emoji-header">
                <span
                  onClick={() => setShowEmojiPicker(false)}
                  style={{ cursor: "pointer" }}
                >
                  <X size={16} />
                </span>
              </div>
              <EmojiPicker
                onEmojiClick={onEmojiClick}
                height={350}
                width="100%"
              />
            </div>
          )}

          {showAttachMenu && (
            <div className="attach-menu">
              <button onClick={() => fileInputRef.current.click()}>
                <ImageIcon size={20} /> صور وفيديو
              </button>
              <button onClick={() => alert("ميزة المستندات قادمة قريباً!")}>
                <FileText size={20} /> مستند
              </button>
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
            accept="image/*"
          />

          {/* ✅ زر الإرسال أول عنصر (يظهر على اليمين في RTL) */}
          <button className="send-btn" onClick={handleSend}>
            <Send size={24} color="#fff" />
          </button>

          {/* حقل الكتابة */}
          <div className="input-wrapper">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              placeholder="اكتب رسالة..."
            />
          </div>

          {/* ✅ الأيقونات الإضافية آخر عنصر (تظهر على اليسار في RTL) */}
          <div className="extra-icons">
            <div
              className="icon-btn"
              onClick={() => {
                setShowEmojiPicker(!showEmojiPicker);
                setShowAttachMenu(false);
              }}
            >
              <Smile size={24} color="#fff" />
            </div>

            <div
              className="icon-btn"
              onClick={() => {
                setShowAttachMenu(!showAttachMenu);
                setShowEmojiPicker(false);
              }}
            >
              <PlusCircle size={24} color="#fff" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
