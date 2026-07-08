"use client";

import { useEffect, useRef, useState } from "react";
import {
  Layout,
  Card,
  Input,
  Button,
  Space,
  Popconfirm,
  message,
  Spin,
  Tag,
} from "antd";
import { CopyOutlined } from "@ant-design/icons";

import Navbar from "@/components/Navbar";
import ChatBubble from "@/components/Chat/ChatBubble";
import {
  chat,
  getChats,
  createChat,
  getMessages,
  deleteChat,
} from "@/lib/api";

const { Sider, Content } = Layout;
const { TextArea } = Input;

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
  sources?: string[];
}

export default function ChatPage() {
  const [loading, setLoading] = useState(false);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatId, setChatId] = useState<number>();
  const [chatList, setChatList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [currentTitle, setCurrentTitle] = useState("新的聊天");

  // 改成组件内部ref，切换会话可重置，不会全局累加冲突
  const messageIdCounter = useRef(0);
  const sendingRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  // 根据关键词过滤会话列表
  const filteredChats = chatList.filter((item: any) => {
    const titleMatch = item.title.toLowerCase().includes(keyword.toLowerCase());
    return titleMatch;
  });

  // 监听滚动位置
  const handleScroll = () => {
    const el = chatContainerRef.current;
    if (!el) return;
    const threshold = 50;
    isAtBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  };

  // 滚动到底部
  const scrollToBottom = () => {
    if (isAtBottomRef.current && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  async function loadChats() {
    const chats = await getChats();
    setChatList(chats);
  }

  async function handleDeleteChat(id: number) {
    try {
      await deleteChat(id);
      message.success("删除成功");
      const chats = await getChats();
      setChatList(chats);

      if (chatId === id) {
        if (chats.length > 0) {
          switchChat(chats[0]);
        } else {
          const chat = await createChat("新的聊天");
          setChatList([chat]);
          setChatId(chat.id);
          setMessages([]);
          messageIdCounter.current = 0;
        }
      }
    } catch (err) {
      console.error("删除会话失败：", err);
      message.error("删除失败");
    }
  }

  useEffect(() => {
    init();
  }, []);

  async function init() {
    try {
      const chats = await getChats();
      setChatList(chats);

      if (chats.length > 0) {
        setChatId(chats[0].id);
        setCurrentTitle(chats[0].title);
        const msgs = await getMessages(chats[0].id);
        // 切换会话重置id计数器
        messageIdCounter.current = 0;
        setMessages(
          msgs.map((m: any) => ({
            id: ++messageIdCounter.current,
            role: m.role,
            content: m.content,
            created_at: m.created_at,
          }))
        );
      } else {
        const chatItem = await createChat("新的聊天");
        setChatList([chatItem]);
        setChatId(chatItem.id);
        setCurrentTitle(chatItem.title);
        messageIdCounter.current = 0;
      }
    } catch (err) {
      console.error(err);
      message.error("初始化聊天失败，请刷新页面重试");
    }
  }

  // 消息更新自动滚动
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 绑定滚动监听
  useEffect(() => {
    const el = chatContainerRef.current;
    if (el) {
      el.addEventListener("scroll", handleScroll);
      return () => el.removeEventListener("scroll", handleScroll);
    }
  }, []);

  async function switchChat(chat: any) {
    if (switchLoading) return;

    setSwitchLoading(true);
    try {
      setChatId(chat.id);
      setCurrentTitle(chat.title);
      const msgs = await getMessages(chat.id);
      // 切换聊天重置id，杜绝重复key
      messageIdCounter.current = 0;
      setMessages(
        msgs.map((m: any) => ({
          id: ++messageIdCounter.current,
          role: m.role,
          content: m.content,
          created_at: m.created_at,
        }))
      );
    } finally {
      setSwitchLoading(false);
    }
  }

  async function newChat() {
    const newChat = await createChat("新的聊天");
    setChatList((old) => [newChat, ...old]);
    setChatId(newChat.id);
    setCurrentTitle(newChat.title);
    setMessages([]);
    messageIdCounter.current = 0;
  }

  async function sendMessage() {
    if (!input.trim()) return;
    if (loading || typing) return;
    if (sendingRef.current) return;

    // 关键修复：没有chatId自动新建会话，杜绝外键500
    let targetChatId = chatId;
    if (!targetChatId) {
      const newChat = await createChat(input.slice(0, 20));
      setChatList((old) => [newChat, ...old]);
      setChatId(newChat.id);
      setCurrentTitle(newChat.title);
      targetChatId = newChat.id;
    }

    sendingRef.current = true;
    const question = input;

    const userMsg: ChatMessage = {
      id: ++messageIdCounter.current,
      role: "user",
      content: question,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const data = await chat(question, targetChatId!);
      setLoading(false);
      setTyping(true);

      const aiMsgId = ++messageIdCounter.current;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: "assistant",
          content: "",
          created_at: new Date().toISOString(),
          sources: data.sources || [],
        },
      ]);

      let text = "";
      const fullText = data.reply;

      for (let i = 0; i < fullText.length; i++) {
        text += fullText[i];
        if (i % 5 === 0 || i === fullText.length - 1) {
          setMessages((prev) => {
            const arr = [...prev];
            const idx = arr.findIndex((m) => m.id === aiMsgId);
            if (idx > -1) {
              arr[idx] = { ...arr[idx], content: text };
            }
            return arr;
          });
        }
      }

      setTyping(false);
    } catch (err) {
      console.error(err);
      message.error("AI请求失败，请重试");
      setLoading(false);
      setTyping(false);
    } finally {
      sendingRef.current = false;
    }
  }

  // 复制消息
  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      message.success("已复制到剪贴板");
    } catch {
      message.error("复制失败");
    }
  };

  // 格式化时间
  const formatTime = (iso?: string) => {
    if (!iso) return "";
    return new Date(iso).toLocaleString();
  };

  // 导出Markdown
  function exportMarkdown() {
    let text = `# ${currentTitle}\n\n`;

    messages.forEach((m) => {
      const timeStr = m.created_at ? `时间：${formatTime(m.created_at)}` : "";
      if (m.role === "user") {
        text += `## 👤 用户\n\n${timeStr}\n\n${m.content}\n\n---\n\n`;
      } else {
        text += `## 🤖 AI\n\n${timeStr}\n\n${m.content}\n\n---\n\n`;
      }
    });

    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentTitle}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // 导出TXT
  function exportTxt() {
    let text = "";

    messages.forEach((m) => {
      const timeStr = m.created_at ? `时间：${formatTime(m.created_at)}\n` : "";
      text += `${m.role === "user" ? "用户" : "AI"}：\n`;
      text += timeStr;
      text += `${m.content}\n\n`;
    });

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentTitle}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Navbar />

      {/* 修改点3：外层Layout自适应 */}
      <Layout
        style={{
          flex: 1,
          overflow: "hidden",
        }}
      >
        {/* 左侧会话列表 */}
        <Sider
          width={260}
          theme="light"
          style={{
            borderRight: "1px solid #eee",
            padding: 16,
            overflow: "auto",
          }}
        >
          <Button
            type="primary"
            block
            onClick={newChat}
            style={{ marginBottom: 16 }}
          >
            + 新建聊天
          </Button>

          <Input
            placeholder="搜索聊天..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ marginTop: 12, marginBottom: 16 }}
          />

          <div>
            {filteredChats.map((item: any) => (
              <div
                key={item.id}
                onClick={() => switchChat(item)}
                style={{
                  cursor: "pointer",
                  padding: "8px 8px",
                  background: item.id === chatId ? "#e6f4ff" : "transparent",
                  borderRadius: 6,
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    flex: 1,
                    minWidth: 0,
                    textAlign: "left",
                  }}
                >
                  {item.title}
                </span>

                <Popconfirm
                  title="确定删除该聊天？"
                  onConfirm={(e) => {
                    e?.stopPropagation();
                    handleDeleteChat(item.id);
                  }}
                >
                  <Button
                    danger
                    size="small"
                    onClick={(e) => e.stopPropagation()}
                  >
                    删除
                  </Button>
                </Popconfirm>
              </div>
            ))}
          </div>
        </Sider>

        {/* 修改点2：Content 去掉居中，自适应高度 */}
        <Content
          style={{
            flex: 1,
            padding: 20,
            background: "#f5f5f5",
            overflow: "hidden",
          }}
        >
          {/* 修改点4：内层撑开容器 */}
          <div
            style={{
              width: "100%",
              height: "100%",
            }}
          >
            {/* 修改点1：Card宽度100%，删除固定900px */}
            <Card
              title={currentTitle}
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
              styles={{
                body: {
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  padding: 0,
                },
              }}
            >
              <div
                ref={chatContainerRef}
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: 24,
                  background: "#fafafa",
                  position: "relative",
                }}
              >
                {switchLoading && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: "rgba(255,255,255,0.7)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 10,
                    }}
                  >
                    <Spin description="切换聊天中..." />
                  </div>
                )}

                {messages.map((msg) => (
                  <div key={msg.id} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                      <div style={{ flex: 1 }}>
                        <ChatBubble role={msg.role} content={msg.content} />
                      </div>
                      {msg.role === "assistant" && (
                        <Button
                          type="text"
                          size="small"
                          icon={<CopyOutlined />}
                          onClick={() => handleCopy(msg.content)}
                          style={{ marginTop: 4 }}
                        />
                      )}
                    </div>

                    {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                      <div style={{ marginTop: 8, paddingLeft: 8 }}>
                        <span style={{ fontSize: 12, color: "#999", marginRight: 8 }}>
                          📚 引用资料：
                        </span>
                        {msg.sources.map((s, i) => (
                          <Tag key={i} color="blue" style={{ marginBottom: 4 }}>
                            {s}
                          </Tag>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {typing && (
                  <ChatBubble role="assistant" content="▍ 正在思考..." />
                )}

                <div ref={bottomRef} />
              </div>

              <div style={{ borderTop: "1px solid #eee", padding: 20 }}>
                <Space orientation="vertical" style={{ width: "100%" }}>
                  {/* 修改点5：TextArea 自适应高度 min3行 max8行 */}
                  <TextArea
                    autoSize={{
                      minRows: 3,
                      maxRows: 8
                    }}
                    disabled={loading || typing}
                    placeholder="输入问题，Enter发送，Shift+Enter换行"
                    onChange={(e) => setInput(e.target.value)}
                    onPressEnter={(e) => {
                      if (!e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                  />

                  <Space style={{ marginTop: 12, justifyContent: "flex-end" }}>
                    <Button onClick={exportTxt}>导出 TXT</Button>
                    <Button onClick={exportMarkdown}>导出 Markdown</Button>
                    <Button
                      type="primary"
                      loading={loading || typing}
                      disabled={!input.trim()}
                      onClick={sendMessage}
                    >
                      发送
                    </Button>
                  </Space>
                </Space>
              </div>
            </Card>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}