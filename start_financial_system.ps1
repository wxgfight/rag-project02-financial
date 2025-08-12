# 金融领域专有名词标准化系统启动脚本
# 适用于Windows PowerShell环境

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "金融领域专有名词标准化系统" -ForegroundColor Green
Write-Host "Financial Domain Terminology Standardization System" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Cyan

# 检查Python环境
Write-Host "`n[1/5] 检查Python环境..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Python环境正常: $pythonVersion" -ForegroundColor Green
    } else {
        Write-Host "✗ Python环境异常，请检查Python安装" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ 未找到Python，请先安装Python 3.13+" -ForegroundColor Red
    exit 1
}

# 检查Node.js环境
Write-Host "`n[2/5] 检查Node.js环境..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Node.js环境正常: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "✗ Node.js环境异常，请检查Node.js安装" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ 未找到Node.js，请先安装Node.js 18+" -ForegroundColor Red
    exit 1
}

# 检查虚拟环境
Write-Host "`n[3/5] 检查Python虚拟环境..." -ForegroundColor Yellow
if (Test-Path "venv") {
    Write-Host "✓ 虚拟环境已存在" -ForegroundColor Green
} else {
    Write-Host "! 虚拟环境不存在，正在创建..." -ForegroundColor Yellow
    python -m venv venv
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ 虚拟环境创建成功" -ForegroundColor Green
    } else {
        Write-Host "✗ 虚拟环境创建失败" -ForegroundColor Red
        exit 1
    }
}

# 激活虚拟环境并安装依赖
Write-Host "`n[4/5] 激活虚拟环境并安装依赖..." -ForegroundColor Yellow
try {
    # 激活虚拟环境
    & "venv\Scripts\Activate.ps1"
    
    # 升级pip
    python -m pip install --upgrade pip
    
    # 安装后端依赖
    Write-Host "安装后端依赖..." -ForegroundColor Cyan
    pip install -r backend/requirements.txt
    
    Write-Host "✓ 后端依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "✗ 依赖安装失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 安装前端依赖
Write-Host "`n[5/5] 安装前端依赖..." -ForegroundColor Yellow
try {
    Set-Location frontend
    npm install
    Set-Location ..
    Write-Host "✓ 前端依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "✗ 前端依赖安装失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n===============================================" -ForegroundColor Cyan
Write-Host "环境检查完成！" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Cyan

# 启动说明
Write-Host "`n启动说明:" -ForegroundColor Yellow
Write-Host "1. 启动后端服务:" -ForegroundColor White
Write-Host "   Set-Location backend" -ForegroundColor Gray
Write-Host "   & 'venv\Scripts\Activate.ps1'" -ForegroundColor Gray
Write-Host "   uvicorn main:app --host 0.0.0.0 --port 8000 --reload" -ForegroundColor Gray

Write-Host "`n2. 启动前端服务:" -ForegroundColor White
Write-Host "   Set-Location frontend" -ForegroundColor Gray
Write-Host "   npm start" -ForegroundColor Gray

Write-Host "`n3. 构建向量数据库:" -ForegroundColor White
Write-Host "   Set-Location backend/tools" -ForegroundColor Gray
Write-Host "   & '..\..\venv\Scripts\Activate.ps1'" -ForegroundColor Gray
Write-Host "   python create_financial_db.py" -ForegroundColor Gray

Write-Host "`n4. 访问系统:" -ForegroundColor White
Write-Host "   前端: http://localhost:3000" -ForegroundColor Gray
Write-Host "   后端API: http://localhost:8000" -ForegroundColor Gray
Write-Host "   API文档: http://localhost:8000/docs" -ForegroundColor Gray

Write-Host "`n注意: 首次使用需要先构建向量数据库！" -ForegroundColor Red
Write-Host "===============================================" -ForegroundColor Cyan
