const BASE_URL = "http://127.0.0.1:5000";

// =====================
// Plans 学习计划
// =====================
export async function getPlans() {
  const res = await fetch(`${BASE_URL}/api/plans`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "获取计划失败");
  }
  return res.json();
}

export async function addPlan(title: string) {
  const res = await fetch(`${BASE_URL}/api/plans`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "添加计划失败");
  }
  return res.json();
}

export async function deletePlan(id: number) {
  const res = await fetch(`${BASE_URL}/api/plans/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "删除计划失败");
  }
  return res.json();
}

export async function getPlan(id: number) {
  const res = await fetch(`${BASE_URL}/api/plans/${id}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "获取计划详情失败");
  }
  return res.json();
}

export async function updatePlan(id: number, data: Record<string, any>) {
  const res = await fetch(`${BASE_URL}/api/plans/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "更新计划失败");
  }
  return res.json();
}

// =====================
// Notes 笔记
// =====================
export async function getNotes() {
  const res = await fetch(`${BASE_URL}/api/notes`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "获取笔记失败");
  }
  return res.json();
}

export async function getNote(id: number) {
  const res = await fetch(`${BASE_URL}/api/notes/${id}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "获取笔记详情失败");
  }
  return res.json();
}

export async function addNote(title: string) {
  const res = await fetch(`${BASE_URL}/api/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "新建笔记失败");
  }
  return res.json();
}

export async function updateNote(
  id: number,
  note: { title: string; content: string }
) {
  const res = await fetch(`${BASE_URL}/api/notes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "保存笔记失败");
  }
  return res.json();
}

export async function deleteNote(id: number) {
  const res = await fetch(`${BASE_URL}/api/notes/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "删除笔记失败");
  }
}

// =====================
// Chat 聊天会话 & AI
// =====================
export async function chat(message: string, chatId: number) {
  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, chat_id: chatId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "AI请求失败");
  }
  return res.json();
}

export async function getChats() {
  const res = await fetch(`${BASE_URL}/api/chats`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "获取会话列表失败");
  }
  return res.json();
}

export async function createChat(title: string) {
  const res = await fetch(`${BASE_URL}/api/chats`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "创建会话失败");
  }
  return res.json();
}

export async function getMessages(chatId: number) {
  const res = await fetch(`${BASE_URL}/api/messages/${chatId}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "获取聊天记录失败");
  }
  return res.json();
}

export async function deleteChat(chatId: number) {
  const res = await fetch(`${BASE_URL}/api/chats/${chatId}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "删除会话失败");
  }
  return res.json();
}

// =====================
// 文件上传 / 知识库文件
// =====================
export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  console.log("正在上传文件:", file.name, "大小:", file.size);

  const res = await fetch(`${BASE_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });
  console.log("上传响应状态码:", res.status);

  const data = await res.json().catch(() => ({}));
  console.log("上传后端返回:", data);

  if (!res.ok) {
    throw new Error(data.error || `上传失败 状态码:${res.status}`);
  }
  return data;
}

export async function getFiles() {
  const res = await fetch(`${BASE_URL}/api/files`);
  return res.json();
}

export async function deleteFile(filename: string) {
  const res = await fetch(`${BASE_URL}/api/files/${encodeURIComponent(filename)}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "删除文件失败");
  }
}

// =====================
// 知识库 & 数据看板
// =====================
export async function getKnowledge() {
  const res = await fetch(`${BASE_URL}/api/knowledge`);
  return res.json();
}

export async function getDashboard() {
  const res = await fetch(`${BASE_URL}/api/dashboard`);
  return res.json();
}