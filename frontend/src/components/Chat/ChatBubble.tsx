"use client";

import { useState } from "react";
import {
  Avatar,
  Card,
  Flex,
  Button,
  Tooltip,
  message,
} from "antd";
import {
  UserOutlined,
  RobotOutlined,
  CopyOutlined,
  CheckOutlined,
} from "@ant-design/icons";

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

  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);

      setCopied(true);
      message.success("已复制到剪贴板");

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      message.error("复制失败");
    }
  }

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
          <>
            {/* AI工具栏 */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 8,
              }}
            >
              <Tooltip title={copied ? "已复制" : "复制回答"}>
                <Button
                  size="small"
                  type="text"
                  icon={
                    copied ? (
                      <CheckOutlined style={{ color: "#52c41a" }} />
                    ) : (
                      <CopyOutlined />
                    )
                  }
                  onClick={handleCopy}
                />
              </Tooltip>
            </div>

            <MarkdownMessage content={content} />
          </>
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