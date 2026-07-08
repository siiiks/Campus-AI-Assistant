"use client";

import { Avatar, Card, Flex } from "antd";
import { UserOutlined, RobotOutlined } from "@ant-design/icons";
import MarkdownMessage from "@/components/MarkdownMessage";

interface Props {
  role: "user" | "assistant";
  content: string;
}

export default function ChatBubble({
  role,
  content,
}: Props) {
  const isUser = role === "user";

  return (
    <Flex
      justify={isUser ? "flex-end" : "flex-start"}
      style={{
        marginBottom: 20,
      }}
    >
      {!isUser && (
        <Avatar
          icon={<RobotOutlined />}
          style={{
            marginRight: 10,
            background: "#1677ff",
          }}
        />
      )}

      <Card
        size="small"
        style={{
          maxWidth: "75%",
          borderRadius: 12,
          background: isUser ? "#1677ff" : "#ffffff",
          color: isUser ? "#fff" : "#000",
        }}
      >
        {isUser ? (
          <div
            style={{
              whiteSpace: "pre-wrap",
              color: "#fff",
            }}
          >
            {content}
          </div>
        ) : (
          <MarkdownMessage content={content} />
        )}
      </Card>

      {isUser && (
        <Avatar
          icon={<UserOutlined />}
          style={{
            marginLeft: 10,
            background: "#52c41a",
          }}
        />
      )}
    </Flex>
  );
}