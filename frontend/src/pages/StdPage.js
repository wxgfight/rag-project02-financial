import React, { useState } from 'react';
import { AlertCircle, Database, Settings, FileText } from 'lucide-react';

const StdPage = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // 金融术语类型选项
  const [options, setOptions] = useState({
    investment: true,
    banking: true,
    insurance: true,
    securities: true,
    derivatives: true,
    riskManagement: true,
    accounting: true,
    taxation: true,
    compliance: true,
    allFinancialTerms: true,
  });

  const [embeddingOptions, setEmbeddingOptions] = useState({
    provider: 'huggingface',
    model: 'BAAI/bge-m3',
    dbName: 'financial_bge_m3',
    collectionName: 'financial_concepts'
  });

  const handleOptionChange = (e) => {
    const { name, checked } = e.target;
    
    if (name === 'allFinancialTerms') {
      // 如果选择 allFinancialTerms，则设置所有选项为相同状态
      setOptions(prevOptions => {
        const newOptions = {};
        Object.keys(prevOptions).forEach(key => {
          newOptions[key] = checked;
        });
        return newOptions;
      });
    } else {
      // 更新单个选项
      setOptions(prevOptions => ({
        ...prevOptions,
        [name]: checked,
        // 如果取消选择任何一个选项，allFinancialTerms 也取消选择
        allFinancialTerms: checked && 
          Object.entries(prevOptions)
            .filter(([key]) => key !== 'allFinancialTerms' && key !== name)
            .every(([, value]) => value)
      }));
    }
  };

  const handleEmbeddingOptionChange = (e) => {
    const { name, value } = e.target;
    setEmbeddingOptions(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');
    setResult('');
    try {
      const response = await fetch('http://localhost:8000/api/std', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: input, 
          options,
          embeddingOptions 
        }),
      });
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error:', error);
      setError(`处理请求时发生错误: ${error.message}`);
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-blue-800">金融术语标准化 📊</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧面板：文本输入和嵌入选项 */}
        <div className="lg:col-span-2 bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-blue-600" />
            输入金融术语
          </h2>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={6}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
            placeholder="请输入需要标准化的金融术语，例如：'股票投资'、'债券收益率'、'期权交易'等..."
          />
          
          {/* 嵌入模型配置 */}
          <div className="bg-gray-50 p-4 rounded-md mb-4">
            <h3 className="text-lg font-semibold mb-3 text-gray-700 flex items-center">
              <Settings className="w-4 h-4 mr-2 text-blue-600" />
              嵌入模型配置
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">提供商</label>
                <select
                  name="provider"
                  value={embeddingOptions.provider}
                  onChange={handleEmbeddingOptionChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="huggingface">HuggingFace</option>
                  <option value="openai">OpenAI</option>
                  <option value="bedrock">AWS Bedrock</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">模型名称</label>
                <input
                  type="text"
                  name="model"
                  value={embeddingOptions.model}
                  onChange={handleEmbeddingOptionChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">数据库名称</label>
                <input
                  type="text"
                  name="dbName"
                  value={embeddingOptions.dbName}
                  onChange={handleEmbeddingOptionChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">集合名称</label>
                <input
                  type="text"
                  name="collectionName"
                  value={embeddingOptions.collectionName}
                  onChange={handleEmbeddingOptionChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? '标准化处理中...' : '标准化金融术语'}
          </button>
        </div>

        {/* 右侧面板：术语类型选项 */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <Database className="w-5 h-5 mr-2 text-blue-600" />
            金融术语类型
          </h2>
          <div className="space-y-3">
            {[
              ['investment', '投资术语', '股票、债券、基金、房地产等'],
              ['banking', '银行术语', '存款、贷款、利率、汇率等'],
              ['insurance', '保险术语', '寿险、财险、理赔、保费等'],
              ['securities', '证券术语', '股票、债券、期权、期货等'],
              ['derivatives', '衍生品术语', '期权、期货、互换、远期等'],
              ['riskManagement', '风险管理术语', '信用风险、市场风险、操作风险等'],
              ['accounting', '会计术语', '资产、负债、收入、费用等'],
              ['taxation', '税务术语', '所得税、增值税、税收筹划等'],
              ['compliance', '合规术语', '监管要求、合规检查、风险控制等'],
            ].map(([key, label, description]) => (
              <div key={key} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-md">
                <input
                  type="checkbox"
                  id={key}
                  name={key}
                  checked={options[key]}
                  onChange={handleOptionChange}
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
            
            <div className="flex items-center pt-4 border-t border-gray-200">
              <input
                type="checkbox"
                id="allFinancialTerms"
                name="allFinancialTerms"
                checked={options.allFinancialTerms}
                onChange={handleOptionChange}
                className="mr-3 rounded text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="allFinancialTerms" className="font-semibold text-gray-800 cursor-pointer">
                所有金融术语
              </label>
            </div>
          </div>
        </div>
      </div>
      
      {/* 结果显示区域 */}
      {(error || result) && (
        <div className="mt-6">
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md" role="alert">
              <p className="font-bold mb-2">错误信息：</p>
              <p className="text-sm">{error}</p>
            </div>
          )}
          {result && (
            <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 mb-6 rounded-md" role="alert">
              <p className="font-bold mb-2">标准化结果：</p>
              <pre className="text-sm overflow-x-auto bg-white p-3 rounded border">{result}</pre>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center text-amber-700 bg-amber-100 p-4 rounded-md mt-6">
        <AlertCircle className="mr-2 flex-shrink-0" />
        <span className="text-sm">
          系统将自动识别输入文本中的金融术语，并在标准金融术语库中查找最匹配的标准术语。支持多种嵌入模型和向量数据库配置。
        </span>
      </div>
    </div>
  );
};

export default StdPage;