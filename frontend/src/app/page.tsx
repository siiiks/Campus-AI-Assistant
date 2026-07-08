"use client";

import { useEffect, useState } from "react";
import {
  Layout,
  Typography,
  Card,
  Button,
  Flex,
  Row,
  Col,
  Statistic,
} from "antd";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getDashboard } from "@/lib/api";

const { Content } = Layout;
const { Title, Paragraph } = Typography;

interface DashboardData {
  plan_count: number;
  finished_count: number;
  chat_count: number;
  file_count: number;
}

export default function HomePage() {
  const [dashboard, setDashboard] = useState<DashboardData>({
    plan_count: 0,
    finished_count: 0,
    chat_count: 0,
    file_count: 0,
  });

  async function loadDashboard() {
    try {
      const data = await getDashboard();
      setDashboard(data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Navbar />

      <Content
        style={{
          maxWidth: 1200,
          margin: "30px auto",
          width: "100%",
          padding: "0 20px",
        }}
      >
        <Flex vertical gap={24}>
          {/* 欢迎 */}
          <Card>
            <Title level={2}>🎓 Campus AI Assistant</Title>

            <Paragraph>
              一个面向大学生的 AI 学习助手，
              提供学习计划、学习笔记、AI问答、
              知识库管理、数据统计等功能。
            </Paragraph>
          </Card>

          {/* 功能入口 */}
          <Flex gap={20} wrap="wrap">
            <Card style={{ flex: 1, minWidth: 260 }}>
              <Title level={4}>📚 学习计划</Title>

              <Paragraph>管理每日学习任务</Paragraph>

              <Link href="/plans">
                <Button type="primary">进入</Button>
              </Link>
            </Card>

            <Card style={{ flex: 1, minWidth: 260 }}>
              <Title level={4}>📝 学习笔记</Title>

              <Paragraph>保存学习记录</Paragraph>

              <Link href="/notes">
                <Button type="primary">进入</Button>
              </Link>
            </Card>

            <Card style={{ flex: 1, minWidth: 260 }}>
              <Title level={4}>🤖 AI聊天</Title>

              <Paragraph>DeepSeek-R1 本地模型</Paragraph>

              <Link href="/chat">
                <Button type="primary">开始聊天</Button>
              </Link>
            </Card>

            <Card style={{ flex: 1, minWidth: 260 }}>
              <Title level={4}>📚 知识库</Title>

              <Paragraph>上传学习资料并进行AI问答</Paragraph>

              <Link href="/knowledge">
                <Button type="primary">进入</Button>
              </Link>
            </Card>
          </Flex>

          {/* Dashboard */}
          <Card>
            <Title level={3}>📊 数据概览</Title>

            <Row gutter={[20, 20]}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="学习计划"
                    value={dashboard.plan_count}
                  />
                </Card>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="已完成计划"
                    value={dashboard.finished_count}
                  />
                </Card>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="聊天会话"
                    value={dashboard.chat_count}
                  />
                </Card>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="知识库文件"
                    value={dashboard.file_count}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Flex>
      </Content>
    </Layout>
  );
}