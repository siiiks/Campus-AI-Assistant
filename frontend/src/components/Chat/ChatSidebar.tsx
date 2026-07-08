"use client";

import { Button, List, Popconfirm } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";

interface ChatItem {
  id: number;
  title: string;
}

interface Props {
  chats: ChatItem[];
  currentId?: number;
  onSelect: (id: number) => void;
  onCreate: () => void;
  onDelete: (id: number) => void;
}

export default function ChatSidebar({
  chats,
  currentId,
  onSelect,
  onCreate,
  onDelete,
}: Props) {
  return (
    <div
      style={{
        width: 260,
        borderRight: "1px solid #eee",
        display: "flex",
        flexDirection: "column",
        background: "#fff",
      }}
    >
      <div style={{ padding: 16 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          block
          onClick={onCreate}
        >
          新聊天
        </Button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
        }}
      >
        <List
          dataSource={chats}
          renderItem={(item) => (
            <List.Item
              style={{
                cursor: "pointer",
                padding: "10px 16px",
                background:
                  currentId === item.id
                    ? "#e6f4ff"
                    : "transparent",
              }}
              onClick={() => onSelect(item.id)}
              actions={[
                <Popconfirm
                  key="delete"
                  title="删除该聊天？"
                  onConfirm={() => onDelete(item.id)}
                >
                  <DeleteOutlined />
                </Popconfirm>,
              ]}
            >
              {item.title}
            </List.Item>
          )}
        />
      </div>
    </div>
  );
}