from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.utils import secure_filename

# 导入基础库 + ollama
from dotenv import load_dotenv
from supabase import create_client
import os
import ollama
import uuid

from pypdf import PdfReader
from docx import Document

# 向量检索依赖
from sentence_transformers import SentenceTransformer
import faiss

app = Flask(__name__)
CORS(app)

# ====================== 基础配置 ======================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

ALLOWED_EXTENSIONS = {"txt", "md", "pdf", "docx"}

app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# ====================== 向量模型配置 ======================
MODEL_NAME = "BAAI/bge-small-zh-v1.5"
model = SentenceTransformer(MODEL_NAME, device="cpu")

documents = []       # 存储所有文本块
doc_sources = []     # 每个文本块对应的来源文件名
index = None         # FAISS 向量索引


# ====================== 文本分块（带重叠） ======================
def split_text(text: str, size: int = 500, overlap: int = 100) -> list[str]:
    if overlap >= size:
        overlap = size // 2

    chunks = []
    start = 0
    text_len = len(text)

    while start < text_len:
        end = start + size
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += size - overlap
        if start >= text_len:
            break

    return chunks


# ====================== 重建向量索引 ======================
def rebuild_index():
    global documents, doc_sources, index

    documents = []
    doc_sources = []

    if not os.path.exists(UPLOAD_FOLDER):
        index = None
        print("⚠️  知识库目录不存在，索引已清空")
        return

    for filename in os.listdir(UPLOAD_FOLDER):
        path = os.path.join(UPLOAD_FOLDER, filename)
        content = ""

        try:
            if filename.endswith(".txt") or filename.endswith(".md"):
                with open(path, "r", encoding="utf-8") as f:
                    content = f.read()

            elif filename.endswith(".pdf"):
                pdf = PdfReader(path)
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        content += page_text + "\n"

            elif filename.endswith(".docx"):
                doc = Document(path)
                for p in doc.paragraphs:
                    content += p.text + "\n"

            if not content.strip():
                continue

            chunks = split_text(content, size=500, overlap=100)
            valid_chunks = [c for c in chunks if c.strip()]

            for chunk in valid_chunks:
                documents.append(chunk)
                doc_sources.append(filename)

            print(f"📄 {filename} → {len(valid_chunks)} 个知识块")

        except Exception as e:
            print(f"❌ 读取文件失败 {filename}: {e}")
            continue

    if not documents:
        index = None
        print("⚠️  无有效知识库内容，索引已清空")
        return

    embeddings = model.encode(documents, normalize_embeddings=True)
    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)
    print(f"✅ 向量索引构建完成，共 {len(documents)} 个知识块")


# ====================== 语义检索 ======================
def vector_search(query: str, topk: int = 3) -> list[dict]:
    if index is None or not documents:
        return []

    topk = min(topk, index.ntotal)
    if topk <= 0:
        return []

    q_embedding = model.encode([query], normalize_embeddings=True)
    scores, ids = index.search(q_embedding, topk)

    results = []
    for score, idx in zip(scores[0], ids[0]):
        if idx < len(documents):
            results.append({
                "text": documents[idx],
                "source": doc_sources[idx],
                "score": float(score)
            })

    return results


# ====================== 读取知识库文件（兼容旧调试接口） ======================
def load_knowledge():
    text = ""
    sources = []

    if not os.path.exists(UPLOAD_FOLDER):
        return "", []

    for filename in os.listdir(UPLOAD_FOLDER):
        path = os.path.join(UPLOAD_FOLDER, filename)

        try:
            content = ""

            if filename.endswith(".txt") or filename.endswith(".md"):
                with open(path, "r", encoding="utf-8") as f:
                    content = f.read()

            elif filename.endswith(".pdf"):
                pdf = PdfReader(path)
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        content += page_text + "\n"

            elif filename.endswith(".docx"):
                doc = Document(path)
                for p in doc.paragraphs:
                    content += p.text + "\n"

            if content:
                text += "\n\n"
                text += f"【来源：{filename}】\n"
                text += content
                sources.append(filename)

        except Exception as e:
            print(filename, e)

    return text, sources


# ====================== 数据库配置 ======================
load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")


def supabase_client():
    return create_client(SUPABASE_URL, SUPABASE_KEY)


# 启动时构建一次向量索引
try:
    rebuild_index()
except Exception as e:
    print(f"❌ 初始化向量索引失败: {e}")


# ====================== 根路由 ======================
@app.route("/")
def home():
    return jsonify({"message": "Campus AI Assistant Backend Running"})


# ====================== 知识库调试接口 ======================
@app.route("/api/knowledge")
def get_knowledge():
    text, sources = load_knowledge()
    return jsonify({
        "content": text,
        "length": len(text),
        "sources": sources,
        "message": "知识库内容"
    })


# ====================== 学习计划接口 ======================
# 获取全部学习计划
@app.route("/api/plans", methods=["GET"])
def get_plans():
    supabase = supabase_client()
    result = (
        supabase
        .table("plans")
        .select("*")
        .order("id")
        .execute()
    )
    return jsonify(result.data)


# 获取单个学习计划（修复 .single() 找不到会崩的问题）
@app.route("/api/plans/<int:plan_id>", methods=["GET"])
def get_plan(plan_id):
    supabase = supabase_client()

    try:
        result = (
            supabase
            .table("plans")
            .select("*")
            .eq("id", plan_id)
            .execute()
        )

        if not result.data:
            return jsonify({"error": f"id={plan_id} 的学习计划不存在"}), 404

        return jsonify(result.data[0])

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 新增学习计划
@app.route("/api/plans", methods=["POST"])
def add_plan():
    supabase = supabase_client()
    data = request.json or {}
    result = (
        supabase
        .table("plans")
        .insert({
            "title": data.get("title"),
            "content": data.get("content"),
            "deadline": data.get("deadline"),
            "priority": data.get("priority"),
            "status": data.get("status", "未完成")
        })
        .execute()
    )
    return jsonify(result.data)


# 更新学习计划（全字段）
@app.route("/api/plans/<int:plan_id>", methods=["PUT"])
def update_plan(plan_id):
    supabase = supabase_client()
    data = request.json or {}

    result = (
        supabase
        .table("plans")
        .update({
            "title": data.get("title"),
            "content": data.get("content"),
            "deadline": data.get("deadline"),
            "priority": data.get("priority"),
            "status": data.get("status")
        })
        .eq("id", plan_id)
        .execute()
    )

    return jsonify(result.data)


# 删除学习计划
@app.route("/api/plans/<int:plan_id>", methods=["DELETE"])
def delete_plan(plan_id):
    supabase = supabase_client()
    (
        supabase
        .table("plans")
        .delete()
        .eq("id", plan_id)
        .execute()
    )
    return jsonify({"message": "删除成功"})


# ====================== 笔记接口 ======================
# 获取全部笔记（已改为从Supabase读取，无本地内存数组）
@app.route("/api/notes", methods=["GET"])
def get_notes():
    supabase = supabase_client()
    result = (
        supabase
        .table("notes")
        .select("*")
        .order("id")
        .execute()
    )
    return jsonify(result.data)


# 获取单个笔记
@app.route("/api/notes/<int:note_id>", methods=["GET"])
def get_note(note_id):
    supabase = supabase_client()
    result = supabase.table("notes").select("*").eq("id", note_id).execute()
    data_list = result.data
    if not data_list:
        return jsonify({"error": f"id={note_id} 的笔记不存在"}), 404
    return jsonify(data_list[0])


# 新建笔记
@app.route("/api/notes", methods=["POST"])
def add_note():
    supabase = supabase_client()
    data = request.json or {}

    result = (
        supabase
        .table("notes")
        .insert({
            "title": data.get("title", "未命名笔记"),
            "content": data.get("content", "")
        })
        .execute()
    )

    return jsonify(result.data[0])


# 修改笔记
@app.route("/api/notes/<int:note_id>", methods=["PUT"])
def update_note(note_id):
    supabase = supabase_client()
    data = request.json or {}

    result = (
        supabase
        .table("notes")
        .update({
            "title": data.get("title"),
            "content": data.get("content")
        })
        .eq("id", note_id)
        .execute()
    )

    if not result.data:
        return jsonify({"error": f"id={note_id} 的笔记不存在"}), 404

    return jsonify(result.data[0])


# 删除笔记
@app.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    supabase = supabase_client()
    (
        supabase
        .table("notes")
        .delete()
        .eq("id", note_id)
        .execute()
    )
    return jsonify({"message": "删除成功"})


# ====================== 聊天会话接口 ======================
# 获取所有聊天会话
@app.route("/api/chats", methods=["GET"])
def get_chats():
    supabase = supabase_client()
    result = (
        supabase
        .table("chats")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )
    return jsonify(result.data)


# 创建会话
@app.route("/api/chats", methods=["POST"])
def create_chat():
    supabase = supabase_client()
    data = request.json or {}
    result = (
        supabase
        .table("chats")
        .insert({"title": data.get("title", "新的聊天")})
        .execute()
    )
    return jsonify(result.data[0])


# 删除聊天会话（同时删除消息）
@app.route("/api/chats/<int:chat_id>", methods=["DELETE"])
def delete_chat(chat_id):
    supabase = supabase_client()
    supabase.table("messages").delete().eq("chat_id", chat_id).execute()
    supabase.table("chats").delete().eq("id", chat_id).execute()
    return jsonify({"message": "删除成功"})


# 根据 chat_id 读取会话所有消息
@app.route("/api/messages/<int:chat_id>", methods=["GET"])
def get_messages(chat_id):
    supabase = supabase_client()
    result = (
        supabase
        .table("messages")
        .select("*")
        .eq("chat_id", chat_id)
        .order("created_at")
        .execute()
    )
    return jsonify(result.data)


# 手动保存单条消息
@app.route("/api/messages", methods=["POST"])
def save_message():
    supabase = supabase_client()
    data = request.json or {}
    result = (
        supabase
        .table("messages")
        .insert(data)
        .execute()
    )
    return jsonify(result.data[0])


# ====================== AI 聊天接口 ======================
@app.route("/api/chat", methods=["POST"])
def chat_with_ai():
    supabase = supabase_client()
    data = request.json or {}

    if "message" not in data or "chat_id" not in data:
        return jsonify({"error": "缺少 message 或 chat_id 字段"}), 400

    try:
        search_results = vector_search(data["message"], topk=3)
        knowledge_text = "\n\n".join([item["text"] for item in search_results])
        sources = list(dict.fromkeys([item["source"] for item in search_results]))

        print("=== 语义检索结果 ===")
        print(f"检索到 {len(search_results)} 个相关片段")
        for i, item in enumerate(search_results):
            print(f"[{i+1}] 相似度 {item['score']:.3f} | 来源：{item['source']}")
        print("====================")

        # 处理知识库为空的提示词Bug
        if knowledge_text.strip():
            prompt = f"""
以下是知识库：

{knowledge_text}

请严格依据知识库回答。

问题：

{data["message"]}
"""
        else:
            prompt = f"""
知识库为空。

请直接回答：

知识库中暂无相关内容。

问题：

{data["message"]}
"""

        response = ollama.chat(
            model="deepseek-r1:7b",
            messages=[
                {
                    "role": "system",
                    "content": """你是严谨的知识库问答助手。

只能依据知识库回答。

如果知识库没有内容，就回答：

知识库中暂无相关内容。
"""
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            stream=False
        )

        print("=" * 80)
        print("OLLAMA返回类型：", type(response))
        print("OLLAMA返回原始数据：")
        print(response)
        print("=" * 80)

        # ========= 兼容所有 ollama 版本 =========
        try:
            if isinstance(response, dict):
                reply = response["message"]["content"]
            else:
                reply = response.message.content
        except Exception:
            try:
                reply = response["message"]["content"]
            except Exception:
                reply = str(response)

        print("AI回复：")
        print(reply)

        chat_id = data["chat_id"]

chat_exist = supabase.table("chats").select("id").eq("id", chat_id).execute()
if not chat_exist.data:
    supabase.table("chats").insert({"title": data["message"][:20]}).eq("id", chat_id).execute()
        count = (
            supabase.table("messages")
            .select("id")
            .eq("chat_id", chat_id)
            .execute()
        )

        if len(count.data) == 0:
            title = data["message"][:20]
            supabase.table("chats").update({"title": title}).eq("id", chat_id).execute()

        # 插入消息移除 sources 字段，避免表不存在字段报错
        supabase.table("messages").insert({
            "chat_id": chat_id,
            "role": "user",
            "content": data["message"]
        }).execute()

        supabase.table("messages").insert({
            "chat_id": chat_id,
            "role": "assistant",
            "content": reply
        }).execute()

        # 返回依然携带 sources 给前端展示
        return jsonify({
            "reply": reply,
            "sources": sources
        })

    except Exception as e:
        # 完整打印堆栈，方便定位报错
        import traceback
        traceback.print_exc()
        return jsonify({
            "error": str(e)
        }), 500


# ====================== 文件上传接口 ======================
@app.route("/api/upload", methods=["POST"])
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "没有文件"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "没有选择文件"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "不支持的文件类型"}), 400

    try:
        original_name = secure_filename(file.filename)
        ext = original_name.rsplit(".", 1)[1].lower() if "." in original_name else ""
        new_filename = f"{uuid.uuid4().hex}_{original_name}" if ext else uuid.uuid4().hex

        save_path = os.path.join(UPLOAD_FOLDER, new_filename)
        file.save(save_path)

        rebuild_index()

        total_chunks = len(documents) if documents else 0

        return jsonify({
            "filename": new_filename,
            "original_name": original_name,
            "path": save_path,
            "size": os.path.getsize(save_path),
            "chunks": total_chunks,
            "message": "上传成功，索引已更新"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ====================== 数据看板接口 ======================
@app.route("/api/dashboard", methods=["GET"])
def dashboard():
    supabase = supabase_client()

    plans = supabase.table("plans").select("*").execute().data
    chats = supabase.table("chats").select("*").execute().data
    messages = supabase.table("messages").select("id").execute().data

    finished = len([p for p in plans if p.get("status") == "已完成"])

    file_count = 0
    if os.path.exists(UPLOAD_FOLDER):
        file_count = len(os.listdir(UPLOAD_FOLDER))

    chunk_count = len(documents) if documents else 0
    index_status = "ready" if index is not None else "empty"

    return jsonify({
        "plan_count": len(plans),
        "finished_count": finished,
        "chat_count": len(chats),
        "message_count": len(messages),
        "file_count": file_count,
        "chunk_count": chunk_count,
        "index_status": index_status
    })


# ====================== 文件管理接口 ======================
# 获取文件列表
@app.route("/api/files", methods=["GET"])
def get_files():
    files = []

    if not os.path.exists(UPLOAD_FOLDER):
        return jsonify(files)

    for filename in os.listdir(UPLOAD_FOLDER):
        path = os.path.join(UPLOAD_FOLDER, filename)

        if os.path.isfile(path):
            stat = os.stat(path)
            files.append({
                "name": filename,
                "size": stat.st_size,
                "time": stat.st_mtime
            })

    files.sort(key=lambda x: x["time"], reverse=True)
    return jsonify(files)


# 删除文件
@app.route("/api/files/<filename>", methods=["DELETE"])
def delete_file(filename):
    path = os.path.join(UPLOAD_FOLDER, filename)

    if os.path.exists(path):
        os.remove(path)
        rebuild_index()
        total_chunks = len(documents) if documents else 0
        print(f"✅ 重新索引完成，剩余 {total_chunks} 个知识块")
        return jsonify({
            "message": "删除成功，索引已更新",
            "chunks": total_chunks
        })

    return jsonify({"error": "文件不存在"}), 404


# 文件大小超限错误处理
@app.errorhandler(413)
def too_large(e):
    return jsonify({"error": "文件过大，最大支持 16MB"}), 413


# ====================== 启动入口 ======================
if __name__ == "__main__":
    # 打印所有已注册路由，方便排查 404/405
    print("\n" + "=" * 50)
    print("已注册的 Flask 路由：")
    print("=" * 50)
    for rule in app.url_map.iter_rules():
        methods = ",".join(sorted(rule.methods - {"HEAD", "OPTIONS"}))
        print(f"  {methods:10s}  {rule.rule}")
    print("=" * 50 + "\n")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )