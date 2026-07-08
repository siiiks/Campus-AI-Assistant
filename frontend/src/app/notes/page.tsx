"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layout,
  Typography,
  Card,
  Button,
  Space,
  Spin,
  Empty,
} from "antd";

import Navbar from "@/components/Navbar";
import { getNotes } from "@/lib/api";

const { Content } = Layout;
const { Title, Paragraph } = Typography;

interface Note {
  id: number;
  title: string;
  content: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, []);

  async function loadNotes() {
    try {
      const data = await getNotes();
      setNotes(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
        <Card>
          <Title level={3}>📄 最近学习笔记</Title>

          {loading ? (
            <div style={{ textAlign: "center", padding: 60 }}>
              <Spin />
            </div>
          ) : notes.length === 0 ? (
            <Empty description="暂无学习笔记" />
          ) : (
            notes.map((item) => (
              <Card
                key={item.id}
                hoverable
                style={{ marginTop: 16 }}
              >
                <Link href={`/notes/${item.id}`}>
                  <Title level={4}>
                    {item.title}
                  </Title>
                </Link>

                <Paragraph
                  ellipsis={{
                    rows: 2,
                  }}
                >
                  {item.content}
                </Paragraph>

                <Space>
                  <Link href={`/notes/${item.id}`}>
                    <Button type="primary">
                      编辑
                    </Button>
                  </Link>
                </Space>
              </Card>
            ))
          )}
        </Card>
      </Content>
    </Layout>
  );
}