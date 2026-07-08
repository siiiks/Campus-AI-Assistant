import os
from sentence_transformers import SentenceTransformer
import faiss

# 加载中文向量模型（首次运行会自动下载模型）
model = SentenceTransformer("BAAI/bge-small-zh-v1.5")

# 全局变量：存储原始文本块和 FAISS 索引
documents = []
index = None


def split_text(text: str, size: int = 500) -> list[str]:
    """
    将长文本按固定字符长度切分为多个片段
    :param text: 待切分的完整文本
    :param size: 每个片段的字符长度，默认 500
    :return: 文本块列表
    """
    chunks = []
    for i in range(0, len(text), size):
        chunks.append(text[i:i + size])
    return chunks


def build_index(chunks: list[str]) -> None:
    """
    基于文本块列表构建 FAISS 向量索引
    :param chunks: 文本块列表
    """
    global index
    global documents

    documents = chunks

    # 批量编码文本为向量
    embeddings = model.encode(chunks)
    dim = embeddings.shape[1]

    # 初始化 L2 距离索引并添加向量
    index = faiss.IndexFlatL2(dim)
    index.add(embeddings)


def search(query: str, topk: int = 3) -> list[str]:
    """
    根据查询语句语义检索最相关的文本块
    :param query: 查询问题
    :param topk: 返回最相关的片段数量，默认 3
    :return: 相关文本块列表
    """
    if index is None:
        return []

    # 编码查询向量
    q = model.encode([query])

    # FAISS 检索，返回距离和对应索引
    distance, ids = index.search(q, topk)

    result = []
    for i in ids[0]:
        if i < len(documents):
            result.append(documents[i])

    return result