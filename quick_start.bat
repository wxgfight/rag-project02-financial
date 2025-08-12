@echo off
chcp 65001 >nul
title 金融领域专有名词标准化系统 - 快速启动

echo ===============================================
echo 金融领域专有名词标准化系统
echo Financial Domain Terminology Standardization System
echo ===============================================
echo.

echo 正在启动系统...
echo.

echo [1/3] 启动后端服务...
start "后端服务" cmd /k "cd backend && ..\venv\Scripts\activate.bat && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/3] 等待后端服务启动...
timeout /t 5 /nobreak >nul

echo [3/3] 启动前端服务...
start "前端服务" cmd /k "cd frontend && npm start"

echo.
echo ===============================================
echo 系统启动完成！
echo ===============================================
echo.
echo 前端地址: http://localhost:3000
echo 后端API: http://localhost:8000
echo API文档: http://localhost:8000/docs
echo.
echo 注意: 首次使用需要先构建向量数据库！
echo 构建命令: cd backend/tools && ..\..\venv\Scripts\activate.bat && python create_financial_db.py
echo.
pause
