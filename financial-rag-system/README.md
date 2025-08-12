# 金融领域专有名词标准化系统

基于RAG（检索增强生成）技术的金融术语标准化和智能处理系统。

## 系统功能

- **金融术语标准化**: 将非标准金融术语映射到标准金融术语库
- **金融实体识别**: 识别文本中的金融实体（公司、产品、指标等）
- **金融缩写扩展**: 将金融缩写扩展为完整术语
- **金融文本生成**: 基于金融知识生成专业文本
- **金融拼写纠正**: 纠正金融术语的拼写错误

## 技术架构

- **后端**: FastAPI + Python 3.13
- **前端**: React + Tailwind CSS
- **向量数据库**: Milvus
- **嵌入模型**: BGE-M3
- **大语言模型**: Ollama (Qwen2.5:7B)

## 快速开始

### 环境要求

- Python 3.13+
- Node.js 18+
- 8GB+ RAM

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd financial-rag-system
```

2. **后端设置**
```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

3. **前端设置**
```bash
cd frontend
npm install
```

4. **启动服务**
```bash
# 后端
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# 前端
cd frontend
npm start
```

## 数据说明

系统使用包含15,886条金融标准术语的数据库，涵盖：
- 投资术语
- 银行术语
- 保险术语
- 证券术语
- 衍生品术语
- 风险管理术语

## API文档

启动后端服务后，访问 `http://localhost:8000/docs` 查看完整的API文档。

## 许可证

MIT License
