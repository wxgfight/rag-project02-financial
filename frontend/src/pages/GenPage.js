import React, { useState } from 'react';
import { AlertCircle, FileText, Settings, Zap, BarChart3, TrendingUp, Shield, BookOpen } from 'lucide-react';

const GenPage = () => {
  // 基础状态
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState('');
  
  // 生成方法选择
  const [method, setMethod] = useState('generate_investment_report');
  const methods = {
    generate_investment_report: '生成投资分析报告',
    generate_risk_assessment: '生成风险评估报告',
    generate_financial_analysis: '生成财务分析报告',
    generate_market_research: '生成市场研究报告',
    generate_educational_content: '生成金融教育内容'
  };

  // 金融项目信息
  const [projectInfo, setProjectInfo] = useState({
    name: '',
    type: '',
    industry: '',
    market: '',
    description: ''
  });

  // 财务数据
  const [financialData, setFinancialData] = useState({
    revenue: '',
    profit: '',
    assets: '',
    liabilities: '',
    marketCap: ''
  });

  // 分析要求
  const [analysisRequirements, setAnalysisRequirements] = useState('');
  const [targetAudience, setTargetAudience] = useState('');

  // 生成风格
  const [style, setStyle] = useState('formal');
  const styles = {
    formal: '正式严谨',
    casual: '通俗易懂',
    technical: '专业术语',
    educational: '教育科普'
  };

  // LLM 配置选项
  const [llmOptions, setLlmOptions] = useState({
    provider: 'ollama',
    model: 'qwen2.5:7b'
  });

  const handleProjectInfoChange = (e) => {
    const { name, value } = e.target;
    setProjectInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFinancialDataChange = (e) => {
    const { name, value } = e.target;
    setFinancialData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLlmOptionChange = (e) => {
    const { name, value } = e.target;
    setLlmOptions(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_info: projectInfo,
          financial_data: financialData,
          analysis_requirements: analysisRequirements,
          target_audience: targetAudience,
          method,
          style,
          llmOptions
        }),
      });
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error:', error);
      setResult('处理请求时发生错误。');
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-blue-800">金融内容生成 📊</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧面板：输入表单 */}
        <div className="lg:col-span-2 bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-blue-600" />
            项目信息
          </h2>
          
          {/* 项目基本信息 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
              <input
                type="text"
                name="name"
                value={projectInfo.name}
                onChange={handleProjectInfoChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例如：腾讯控股投资分析"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">项目类型</label>
              <select
                name="type"
                value={projectInfo.type}
                onChange={handleProjectInfoChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">选择项目类型</option>
                <option value="investment">投资分析</option>
                <option value="risk_assessment">风险评估</option>
                <option value="financial_analysis">财务分析</option>
                <option value="market_research">市场研究</option>
                <option value="educational">教育内容</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">所属行业</label>
              <input
                type="text"
                name="industry"
                value={projectInfo.industry}
                onChange={handleProjectInfoChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例如：互联网、金融、制造业等"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">目标市场</label>
              <input
                type="text"
                name="market"
                value={projectInfo.market}
                onChange={handleProjectInfoChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例如：中国市场、全球市场等"
              />
            </div>
          </div>

          {/* 项目描述 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">项目描述</label>
            <textarea
              name="description"
              value={projectInfo.description}
              onChange={handleProjectInfoChange}
              rows={3}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请详细描述项目背景、目标和要求..."
            />
          </div>

          {/* 财务数据输入 */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
              <BarChart3 className="w-4 h-4 mr-2 text-blue-600" />
              财务数据（可选）
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">营业收入</label>
                <input
                  type="text"
                  name="revenue"
                  value={financialData.revenue}
                  onChange={handleFinancialDataChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：1000万元"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">净利润</label>
                <input
                  type="text"
                  name="profit"
                  value={financialData.profit}
                  onChange={handleFinancialDataChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：200万元"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">总资产</label>
                <input
                  type="text"
                  name="assets"
                  value={financialData.assets}
                  onChange={handleFinancialDataChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：5000万元"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">总负债</label>
                <input
                  type="text"
                  name="liabilities"
                  value={financialData.liabilities}
                  onChange={handleFinancialDataChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：2000万元"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">市值</label>
                <input
                  type="text"
                  name="marketCap"
                  value={financialData.marketCap}
                  onChange={handleFinancialDataChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例如：1亿元"
                />
              </div>
            </div>
          </div>

          {/* 分析要求 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">分析要求</label>
            <textarea
              value={analysisRequirements}
              onChange={(e) => setAnalysisRequirements(e.target.value)}
              rows={3}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请描述具体的分析要求，例如：重点分析风险因素、投资价值评估、市场前景预测等..."
            />
          </div>

          {/* 目标受众 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">目标受众</label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="例如：专业投资者、普通投资者、学生、分析师等"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? '生成中...' : '生成金融内容'}
          </button>
        </div>

        {/* 右侧面板：配置选项 */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-blue-600" />
            生成配置
          </h2>
          
          {/* 生成方法选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">生成方法</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {Object.entries(methods).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* 生成风格选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">生成风格</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {Object.entries(styles).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* LLM 配置选项 */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
              <Zap className="w-4 h-4 mr-2 text-blue-600" />
              大语言模型配置
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">提供商</label>
                <select
                  name="provider"
                  value={llmOptions.provider}
                  onChange={handleLlmOptionChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="ollama">Ollama</option>
                  <option value="openai">OpenAI</option>
                  <option value="bedrock">AWS Bedrock</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">模型名称</label>
                <input
                  type="text"
                  name="model"
                  value={llmOptions.model}
                  onChange={handleLlmOptionChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* 功能说明 */}
          <div className="bg-blue-50 p-4 rounded-md">
            <h3 className="text-sm font-medium text-blue-800 mb-2 flex items-center">
              <BookOpen className="w-4 h-4 mr-2" />
              支持的内容类型
            </h3>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• 投资分析报告</li>
              <li>• 风险评估报告</li>
              <li>• 财务分析报告</li>
              <li>• 市场研究报告</li>
              <li>• 金融教育内容</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 结果显示 */}
      {result && (
        <div className="mt-6">
          <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 mb-6 rounded-md" role="alert">
            <p className="font-bold mb-2">生成结果：</p>
            <pre className="whitespace-pre-wrap text-sm bg-white p-3 rounded border overflow-x-auto">{result}</pre>
          </div>
        </div>
      )}

      <div className="flex items-center text-amber-700 bg-amber-100 p-4 rounded-md mt-6">
        <AlertCircle className="mr-2 flex-shrink-0" />
        <span className="text-sm">
          系统将基于您提供的信息和配置，使用大语言模型生成专业的金融内容。支持多种报告类型和生成风格，确保内容的专业性和可读性。
        </span>
      </div>
    </div>
  );
};

export default GenPage; 