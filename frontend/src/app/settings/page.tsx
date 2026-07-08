"use client";
import Link from "next/link";
import {
  Layout,
  Typography,
  Card,
  Button,
  Row,
  Col,
  Statistic,
} from "antd";
const { Content } = Layout;
const { Title } = Typography;

// 模拟数据，后续可对接后端接口
const plans = [
  { id: 1, title: "Python基础", status: "进行中" },
  { id: 2, title: "Next.js开发", status: "未开始" },
];
const notes = [
  { title: "Flask接口", content: "学习了POST请求" },
  { title: "React组件", content: "Props与State" },
  { title: "Ollama本地部署", content: "deepseek-r1运行" },
];

export default function Home() {
  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Content style={{ maxWidth: 1000, margin: "30px auto", width: "100%", padding: "0 20px" }}>
        <Title level={2}>🎓 Campus AI Assistant</Title>
        <p style={{ color: "#666", marginBottom: 30 }}>
          一个面向大学生的 AI 学习助手，提供学习计划、学习笔记、AI问答、数据统计等功能。
        </p>

        {/* 新增统计卡片区域 */}
        <Row gutter={16} style={{ marginBottom: 30 }}>
          <Col span={8}>
            <Card>
              <Statistic title="学习计划" value={plans.length} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title="学习笔记" value={notes.length} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title="AI聊天次数" value={36} />
            </Card>
          </Col>
        </Row>

        {/* 功能入口卡片 */}
        <Row gutter={16}>
          <Col span={8}>
            <Card style={{ textAlign: "center" }}>
              <Title level={4}>📚 学习计划</Title>
              <p style={{ color: "#666" }}>管理每日学习任务</p>
              <Link href="/plans">
                <Button type="primary">进入</Button>
              </Link>
            </Card>
          </Col>
          <Col span={8}>
            <Card style={{ textAlign: "center" }}>
              <Title level={4}>📝 学习笔记</Title>
              <p style={{ color: "#666" }}>保存学习记录</p>
              <Link href="/notes">
                <Button type="primary">进入</Button>
              </Link>
            </Card>
          </Col>
          <Col span={8}>
            <Card style={{ textAlign: "center" }}>
              <Title level={4}>🤖 AI聊天</Title>
              <p style={{ color: "#666" }}>DeepSeek-R1 本地模型</p>
              <Link href="/chat">
                <Button type="primary">开始聊天</Button>
              </Link>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
}