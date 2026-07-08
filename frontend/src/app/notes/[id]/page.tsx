"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Layout,
  Card,
  Typography,
  Input,
  Button,
  Space,
  message,
} from "antd";

import Navbar from "@/components/Navbar";
import MarkdownEditor from "@/components/MarkdownEditor/MarkdownEditor";
import { getNote, updateNote } from "@/lib/api";

const { Content } = Layout;
const { Title } = Typography;

export default function NoteDetailPage() {
  const params = useParams();
  const id = Number(params.id);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const note = await getNote(id);
      setTitle(note.title);
      setContent(note.content);
    } catch {
      message.error("加载笔记失败");
    }
  }

  async function save() {
    setLoading(true);
    try {
      await updateNote(id, {
        title,
        content,
      });
      message.success("保存成功");
    } catch {
      message.error("保存失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Navbar />
      <Content
        style={{
          maxWidth: 1200,
          margin: "30px auto",
          width: "100%",
          padding: "0 20px",
        }}
      >
        <Card>
          <Space
            orientation="vertical"
            style={{ width: "100%" }}
            size={20}
          >
            <Title level={2}>学习笔记</Title>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="标题"
              size="large"
            />
            <MarkdownEditor
              value={content}
              onChange={setContent}
            />
            <Button
              type="primary"
              loading={loading}
              onClick={save}
            >
              保存
            </Button>
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}