"use client";

import Link from "next/link";
import { Layout, Button, Flex, Typography } from "antd";

const { Header } = Layout;
const { Title } = Typography;

export default function Navbar() {
  return (
    <Header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#1677ff",
        padding: "0 32px",
      }}
    >
      <Title
        level={3}
        style={{
          color: "#fff",
          margin: 0,
        }}
      >
        🎓 Campus AI Assistant
      </Title>

      <Flex gap={12}>
        <Link href="/">
          <Button type="text" style={{ color: "#fff" }}>
            首页
          </Button>
        </Link>

        <Link href="/plans">
          <Button type="text" style={{ color: "#fff" }}>
            学习计划
          </Button>
        </Link>

        <Link href="/notes">
          <Button type="text" style={{ color: "#fff" }}>
            学习笔记
          </Button>
        </Link>

        <Link href="/chat">
          <Button type="text" style={{ color: "#fff" }}>
            AI聊天
          </Button>
        </Link>

        {/* 新增：知识库 */}
        <Link href="/knowledge">
          <Button type="text" style={{ color: "#fff" }}>
            知识库
          </Button>
        </Link>
      </Flex>
    </Header>
  );
}