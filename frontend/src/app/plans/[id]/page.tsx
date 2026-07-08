"use client";
import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Layout,
  Typography,
  Card,
  Button,
  Input,
  Flex,
  Tag,
  message,
} from "antd";
import Navbar from "@/components/Navbar";
import { getPlan, updatePlan, deletePlan } from "@/lib/api";

const { Content } = Layout;
const { Title } = Typography;

interface PlanDetail {
  id: number;
  title: string;
  content: string | null;
  deadline: string | null;
  priority: string | null;
  status: string;
}

export default function PlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const planId = Number(id);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<PlanDetail | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editPriority, setEditPriority] = useState("");

  const loadDetail = async () => {
    try {
      const res = await getPlan(planId);
      setPlan(res);
      setEditTitle(res.title);
      setEditContent(res.content || "");
      setEditDeadline(res.deadline || "");
      setEditPriority(res.priority || "中");
    } catch {
      message.error("加载计划详情失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [planId]);

  const handleSave = async () => {
    try {
      await updatePlan(planId, {
        title: editTitle,
        content: editContent,
        deadline: editDeadline,
        priority: editPriority,
        status: plan?.status || "未完成",
      });
      message.success("保存成功");
      loadDetail();
    } catch {
      message.error("保存失败");
    }
  };

  const handleDel = async () => {
    try {
      await deletePlan(planId);
      message.success("删除成功");
      location.href = "/plans";
    } catch {
      message.error("删除失败");
    }
  };

  const statusColor = (s: string) => {
    if (s === "已完成") return "green";
    if (s === "进行中") return "blue";
    return "orange";
  };

  if (loading) return <div style={{ textAlign: "center", padding: 50 }}>加载中...</div>;
  if (!plan) return <div style={{ textAlign: "center", padding: 50 }}>计划不存在</div>;

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Navbar />
      <Content style={{ maxWidth: 800, margin: "40px auto", padding: "0 20px" }}>
        <Card title="编辑学习计划">
          <Flex vertical gap={16}>
            <div>
              <Title level={5}>标题</Title>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </div>
            <div>
              <Title level={5}>内容</Title>
              <Input.TextArea rows={4} value={editContent} onChange={(e) => setEditContent(e.target.value)} />
            </div>
            <div>
              <Title level={5}>截止日期</Title>
              <Input value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} placeholder="例：2026-12-31" />
            </div>
            <div>
              <Title level={5}>优先级</Title>
              <Input value={editPriority} onChange={(e) => setEditPriority(e.target.value)} placeholder="高/中/低" />
            </div>
            <Tag color={statusColor(plan.status)}>{plan.status}</Tag>
            <Flex gap={12}>
              <Button type="primary" onClick={handleSave}>保存修改</Button>
              <Button danger onClick={handleDel}>删除计划</Button>
              <Link href="/plans">
                <Button>返回列表</Button>
              </Link>
            </Flex>
          </Flex>
        </Card>
      </Content>
    </Layout>
  );
}