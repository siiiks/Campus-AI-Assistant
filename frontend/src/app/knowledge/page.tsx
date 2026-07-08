"use client";

import { useEffect, useState } from "react";
import {
  Layout,
  Card,
  Upload,
  Button,
  Table,
  Popconfirm,
  Space,
  Typography,
  App,
} from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

import Navbar from "@/components/Navbar";
import {
  uploadFile,
  getFiles,
  deleteFile,
} from "@/lib/api";

const { Content } = Layout;
const { Title } = Typography;

interface FileItem {
  name: string;
  size: number;
  time: number;
}

export default function KnowledgePage() {
const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadFiles() {
    setLoading(true);
    try {
      const data = await getFiles();
      setFiles(data);
    } catch {
      message.error("获取文件列表失败");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadFiles();
  }, []);

  function formatSize(size: number) {
    if (size < 1024) return size + " B";
    if (size < 1024 * 1024)
      return (size / 1024).toFixed(2) + " KB";
    return (size / 1024 / 1024).toFixed(2) + " MB";
  }

  async function handleDelete(name: string) {
    try {
      await deleteFile(name);
      message.success("删除成功");
      loadFiles();
    } catch {
      message.error("删除失败");
    }
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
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
          <Space
            style={{
              width: "100%",
              justifyContent: "space-between",
              marginBottom: 20,
            }}
          >
            <Title level={3} style={{ margin: 0 }}>
              📚 知识库管理
            </Title>

            <Button
              icon={<ReloadOutlined />}
              onClick={loadFiles}
            >
              刷新
            </Button>
          </Space>

          <Upload
            showUploadList={false}
            customRequest={async ({
              file,
              onSuccess,
              onError,
            }) => {
              try {
                await uploadFile(file as File);
                message.success("上传成功");
                loadFiles();
                onSuccess?.({}, new XMLHttpRequest());
              } catch {
                message.error("上传失败");
                onError?.(new Error());
              }
            }}
          >
            <Button
              type="primary"
              icon={<UploadOutlined />}
            >
              上传资料
            </Button>
          </Upload>

          <Table
            rowKey="name"
            loading={loading}
            dataSource={files}
            pagination={false}
            style={{ marginTop: 20 }}
            columns={[
              {
                title: "文件名",
                dataIndex: "name",
              },
              {
                title: "大小",
                dataIndex: "size",
                width: 120,
                render(value) {
                  return formatSize(value);
                },
              },
              {
                title: "上传时间",
                dataIndex: "time",
                width: 200,
                render(value) {
                  return new Date(
                    value * 1000
                  ).toLocaleString();
                },
              },
              {
                title: "操作",
                width: 100,
                render(_, record) {
                  return (
                    <Popconfirm
                      title="确认删除？"
                      onConfirm={() =>
                        handleDelete(record.name)
                      }
                    >
                      <Button
                        danger
                        size="small"
                        icon={<DeleteOutlined />}
                      >
                        删除
                      </Button>
                    </Popconfirm>
                  );
                },
              },
            ]}
          />
        </Card>
      </Content>
    </Layout>
  );
}