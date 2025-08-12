#!/bin/bash

# 金融领域专有名词标准化系统启动脚本
# 适用于Linux/Mac环境

echo "==============================================="
echo "金融领域专有名词标准化系统"
echo "Financial Domain Terminology Standardization System"
echo "==============================================="

# 检查Python环境
echo -e "\n[1/5] 检查Python环境..."
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
else
    echo "✗ 未找到Python，请先安装Python 3.13+"
    exit 1
fi

PYTHON_VERSION=$($PYTHON_CMD --version 2>&1)
if [ $? -eq 0 ]; then
    echo "✓ Python环境正常: $PYTHON_VERSION"
else
    echo "✗ Python环境异常，请检查Python安装"
    exit 1
fi

# 检查Node.js环境
echo -e "\n[2/5] 检查Node.js环境..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version 2>&1)
    if [ $? -eq 0 ]; then
        echo "✓ Node.js环境正常: $NODE_VERSION"
    else
        echo "✗ Node.js环境异常，请检查Node.js安装"
        exit 1
    fi
else
    echo "✗ 未找到Node.js，请先安装Node.js 18+"
    exit 1
fi

# 检查虚拟环境
echo -e "\n[3/5] 检查Python虚拟环境..."
if [ -d "venv" ]; then
    echo "✓ 虚拟环境已存在"
else
    echo "! 虚拟环境不存在，正在创建..."
    $PYTHON_CMD -m venv venv
    if [ $? -eq 0 ]; then
        echo "✓ 虚拟环境创建成功"
    else
        echo "✗ 虚拟环境创建失败"
        exit 1
    fi
fi

# 激活虚拟环境并安装依赖
echo -e "\n[4/5] 激活虚拟环境并安装依赖..."
source venv/bin/activate

# 升级pip
$PYTHON_CMD -m pip install --upgrade pip

# 安装后端依赖
echo "安装后端依赖..."
pip install -r backend/requirements.txt

if [ $? -eq 0 ]; then
    echo "✓ 后端依赖安装完成"
else
    echo "✗ 后端依赖安装失败"
    exit 1
fi

# 安装前端依赖
echo -e "\n[5/5] 安装前端依赖..."
cd frontend
npm install
cd ..

if [ $? -eq 0 ]; then
    echo "✓ 前端依赖安装完成"
else
    echo "✗ 前端依赖安装失败"
    exit 1
fi

echo -e "\n==============================================="
echo "环境检查完成！"
echo "==============================================="

# 启动说明
echo -e "\n启动说明:"
echo "1. 启动后端服务:"
echo "   cd backend"
echo "   source ../venv/bin/activate"
echo "   uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo -e "\n2. 启动前端服务:"
echo "   cd frontend"
echo "   npm start"

echo -e "\n3. 构建向量数据库:"
echo "   cd backend/tools"
echo "   source ../../venv/bin/activate"
echo "   python create_financial_db.py"

echo -e "\n4. 访问系统:"
echo "   前端: http://localhost:3000"
echo "   后端API: http://localhost:8000"
echo "   API文档: http://localhost:8000/docs"

echo -e "\n注意: 首次使用需要先构建向量数据库！"
echo "==============================================="
