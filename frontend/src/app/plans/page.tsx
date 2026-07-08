"use client";

import { useEffect, useState } from "react";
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
import {
  getPlans,
  addPlan,
  deletePlan,
  updatePlan,
} from "@/lib/api";

const { Content } = Layout;
const { Title } = Typography;

interface Plan {
  id: number;
  title: string;
  status: string;
}

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [title, setTitle] = useState("");

  async function loadPlans() {
    try {
      const data = await getPlans();
      setPlans(data);
    } catch {
      message.error("获取学习计划失败");
    }
  }

  useEffect(() => {
    loadPlans();
  }, []);

  async function handleAdd() {
    if (!title.trim()) {
      message.warning("请输入学习计划");
      return;
    }

    try {
      await addPlan(title);
      setTitle("");
      message.success("添加成功");
      loadPlans();
    } catch {
      message.error("添加失败");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deletePlan(id);
      message.success("删除成功");
      loadPlans();
    } catch {
      message.error("删除失败");
    }
  }

  async function handleFinish(plan: Plan) {
    try {
      await updatePlan(plan.id, {
        title: plan.title,
        content: (plan as any).content ?? "",
        deadline: (plan as any).deadline ?? null,
        priority: (plan as any).priority ?? "中",
        status: "已完成",
      });

      message.success("已完成");
      loadPlans();
    } catch {
      message.error("修改失败");
    }
  }

  function statusColor(status: string) {
    switch (status) {
      case "已完成":
        return "green";
      case "进行中":
        return "blue";
      default:
        return "orange";
    }
  }

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Navbar />

      <Content
        style={{
          maxWidth: 1000,
          margin: "30px auto",
          width: "100%",
          padding: "0 20px",
        }}
      >
        <Flex vertical gap={24}>
          <Card>
            <Title level={3}>📚 我的学习计划</Title>

            <Flex gap={12}>
              <Input
                placeholder="输入新的学习计划..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onPressEnter={handleAdd}
              />

              <Button
                type="primary"
                onClick={handleAdd}
              >
                添加
              </Button>
            </Flex>
          </Card>

          <Flex vertical gap={16}>
            {plans.map((plan) => (
              <Card
                key={plan.id}
                hoverable
              >
                <Flex
                  justify="space-between"
                  align="center"
                  wrap="wrap"
                  gap={16}
                >
                  <div>
                    <Link href={`/plans/${plan.id}`}>
                      <Title
                        level={5}
                        style={{
                          marginBottom: 8
                        }}
                      >
                        {plan.title}
                      </Title>
                    </Link>

                    <Tag color={statusColor(plan.status)}>
                      {plan.status}
                    </Tag>
                  </div>

                  <Flex gap={10}>
                    {plan.status !== "已完成" && (
                      <Button
                        type="primary"
                        onClick={() => handleFinish(plan)}
                      >
                        完成
                      </Button>
                    )}

                    <Button
                      danger
                      onClick={() => handleDelete(plan.id)}
                    >
                      删除
                    </Button>
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Flex>
        </Flex>
      </Content>
    </Layout>
  );
}