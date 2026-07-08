"use client";

import "./globals.css";
import Link from "next/link";
import { Layout, Menu, ConfigProvider, App } from "antd";
import {
  MessageOutlined,
  BookOutlined,
  ReadOutlined,
  HomeOutlined,
  SettingOutlined,
} from "@ant-design/icons";

const { Sider, Content } = Layout;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body style={{ margin: 0 }}>
        <ConfigProvider>
          <App>
            <Layout style={{ minHeight: "100vh" }}>
              {/* 左侧深色侧边导航栏 */}
              <Sider width={220} theme="dark">
                <div
                  style={{
                    color: "#fff",
                    fontSize: 22,
                    textAlign: "center",
                    padding: 20,
                    fontWeight: "bold",
                  }}
                >
                  Campus AI
                </div>

                <Menu
                  theme="dark"
                  mode="inline"
                  items={[
                    {
                      key: "home",
                      icon: <HomeOutlined />,
                      label: <Link href="/">首页</Link>,
                    },
                    {
                      key: "chat",
                      icon: <MessageOutlined />,
                      label: <Link href="/chat">AI聊天</Link>,
                    },
                    {
                      key: "plans",
                      icon: <BookOutlined />,
                      label: <Link href="/plans">学习计划</Link>,
                    },
                    {
                      key: "notes",
                      icon: <ReadOutlined />,
                      label: <Link href="/notes">学习笔记</Link>,
                    },
                    {
                      key: "setting",
                      icon: <SettingOutlined />,
                      label: <Link href="/settings">设置</Link>,
                    },
                  ]}
                />
              </Sider>

              {/* 右侧页面内容区域 */}
              <Layout>
                <Content>{children}</Content>
              </Layout>
            </Layout>
          </App>
        </ConfigProvider>
      </body>
    </html>
  );
}