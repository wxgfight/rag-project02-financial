import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Settings, Zap, FileText } from 'lucide-react';

const CorrPage = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // LLM 配置选项
  const [llmOptions, setLlmOptions] = useState({
    provider: 'ollama',
    model: 'qwen2.5:7b'
  });

  // 拼写纠正选项
  const [correctionOptions, setCorrectionOptions] = useState({
    autoCorrect: true,
    suggestAlternatives: true,
    preserveContext: true,
    financialTermsOnly: true,
    showConfidence: true
  });

  // 金融术语类别
  const [selectedCategories, setSelectedCategories] = useState({
    investment: true,
    banking: true,
    insurance: true,
    securities: true,
    derivatives: true,
    riskManagement: true,
    accounting: true,
    taxation: true,
    compliance: true,
    allCategories: true,
  });

  const handleLlmOptionChange = (e) => {
    const { name, value } = e.target;
    setLlmOptions(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCorrectionOptionChange = (e) => {
    const { name, checked } = e.target;
    setCorrectionOptions(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleCategoryChange = (e) => {
    const { name, checked } = e.target;
    
    if (name === 'allCategories') {
      setSelectedCategories(prev => {
        const newCategories = {};
        Object.keys(prev).forEach(key => {
          newCategories[key] = checked;
        });
        return newCategories;
      });
    } else {
      setSelectedCategories(prev => ({
        ...prev,
        [name]: checked,
        allCategories: checked && 
          Object.entries(prev)
            .filter(([key]) => key !== 'allCategories' && key !== name)
            .every(([, value]) => value)
      }));
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/corr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: input,
          llmOptions,
          correctionOptions,
          categories: selectedCategories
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
      <h1 className="text-3xl font-bold mb-6 text-blue-800">金融术语拼写纠正 ✅</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧面板：文本输入 */}
        <div className="lg:col-span-2 bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-blue-600" />
            输入金融文本
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              需要纠正拼写的金融文本
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={6}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入需要纠正拼写的金融文本，例如：'投姿组合中包含了股票、债券等资产，收益率表现良好，但需要注意风险控制。'"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? '纠正处理中...' : '纠正拼写错误'}
          </button>
        </div>

        {/* 右侧面板：配置选项 */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-blue-600" />
            配置选项
          </h2>
          
          {/* 拼写纠正选项 */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
              纠正选项
            </h3>
            <div className="space-y-3">
              {[
                ['autoCorrect', '自动纠正', '自动识别并纠正明显的拼写错误'],
                ['suggestAlternatives', '建议替代词', '提供多个可能的正确拼写建议'],
                ['preserveContext', '保持上下文', '在纠正时保持文本的语义完整性'],
                ['financialTermsOnly', '仅金融术语', '只纠正金融相关术语的拼写'],
                ['showConfidence', '显示置信度', '显示每个纠正建议的置信度分数'],
              ].map(([key, label, description]) => (
                <div key={key} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-md">
                  <input
                    type="checkbox"
                    id={key}
                    name={key}
                    checked={correctionOptions[key]}
                    onChange={handleCorrectionOptionChange}
                    className="mt-1 rounded text-green-600 focus:ring-green-500"
                  />
                  <div className="flex-1">
                    <label htmlFor={key} className="text-sm font-medium text-gray-700 cursor-pointer">
                      {label}
                    </label>
                    <p className="text-xs text-gray-500 mt-1">{description}</p>
                  </div>
                </div>
              ))}
            </div>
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

          {/* 金融术语类别选择 */}
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-700 mb-3">金融术语类别</h3>
            <div className="space-y-2">
              {[
                ['investment', '投资术语', '股票、债券、基金等'],
                ['banking', '银行术语', '存款、贷款、利率等'],
                ['insurance', '保险术语', '寿险、财险、理赔等'],
                ['securities', '证券术语', '股票、债券、期权等'],
                ['derivatives', '衍生品术语', '期权、期货、互换等'],
                ['riskManagement', '风险管理', '信用风险、市场风险等'],
                ['accounting', '会计术语', '资产、负债、收入等'],
                ['taxation', '税务术语', '所得税、增值税等'],
                ['compliance', '合规术语', '监管要求、合规检查等'],
              ].map(([key, label, description]) => (
                <div key={key} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-md">
                  <input
                    type="checkbox"
                    id={key}
                    name={key}
                    checked={selectedCategories[key]}
                    onChange={handleCategoryChange}
                    className="mt-1 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <label htmlFor={key} className="text-sm font-medium text-gray-700 cursor-pointer">
                      {label}
                    </label>
                    <p className="text-xs text-gray-500 mt-1">{description}</p>
                  </div>
                </div>
              ))}
              
              <div className="flex items-center pt-3 border-t border-gray-200">
                <input
                  type="checkbox"
                  id="allCategories"
                  name="allCategories"
                  checked={selectedCategories.allCategories}
                  onChange={handleCategoryChange}
                  className="mr-3 rounded text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="allCategories" className="font-medium text-gray-800 cursor-pointer">
                  所有类别
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 结果显示区域 */}
      {result && (
        <div className="mt-6">
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-md" role="alert">
            <p className="font-bold mb-2">纠正结果：</p>
            <pre className="whitespace-pre-wrap text-sm bg-white p-3 rounded border overflow-x-auto">{result}</pre>
          </div>
        </div>
      )}
      
      <div className="flex items-center text-amber-700 bg-amber-100 p-4 rounded-md mt-6">
        <AlertCircle className="mr-2 flex-shrink-0" />
        <span className="text-sm">
          系统将自动识别并纠正金融文本中的拼写错误，包括常见的金融术语拼写错误、同音字错误、简繁体混用等。支持多种纠正策略和金融类别配置。
        </span>
      </div>
    </div>
  );
};

export default CorrPage;