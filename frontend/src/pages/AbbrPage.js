import React, { useState } from 'react';
import { AlertCircle, BookOpen, Settings, Zap, Database } from 'lucide-react';

const AbbrPage = () => {
  const [input, setInput] = useState('');
  const [context, setContext] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // 展开方法选择
  const [method, setMethod] = useState('simple_ollama');
  const methods = {
    simple_ollama: '简单大语言模型展开（快速）',
    llm_rank_query_db: '大语言模型展开 + 数据库标准化（更准确）'
  };

  // LLM 配置选项
  const [llmOptions, setLlmOptions] = useState({
    provider: 'ollama',
    model: 'qwen2.5:7b'
  });

  // 向量数据库配置选项
  const [embeddingOptions, setEmbeddingOptions] = useState({
    provider: 'huggingface',
    model: 'BAAI/bge-m3',
    dbName: 'financial_bge_m3',
    collectionName: 'financial_concepts'
  });

  // 金融缩写类别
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

  const handleEmbeddingOptionChange = (e) => {
    const { name, value } = e.target;
    setEmbeddingOptions(prev => ({
      ...prev,
      [name]: value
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
      const response = await fetch('http://localhost:8000/api/abbr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: input,
          context,
          method,
          llmOptions,
          embeddingOptions,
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
      <h1 className="text-3xl font-bold mb-6 text-blue-800">金融缩写扩展 📝</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧面板：文本输入 */}
        <div className="lg:col-span-2 bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
            输入金融文本
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              包含缩写的金融文本
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={4}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入包含金融缩写的文本，例如：'ETF投资组合中包含了SPY、QQQ等指数基金，ROI表现良好，但需要注意VaR风险控制。'"
            />
          </div>

          {method !== 'simple_ollama' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                上下文信息（可选）
              </label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={2}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="输入上下文以获得更好的缩写展开效果，例如：'投资组合管理'、'风险管理'等..."
              />
            </div>
          )}

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? '扩展处理中...' : '扩展金融缩写'}
          </button>
        </div>

        {/* 右侧面板：配置选项 */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-blue-600" />
            配置选项
          </h2>
          
          {/* 展开方法选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">展开方法</label>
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

          {/* 向量数据库配置选项 */}
          {method !== 'simple_ollama' && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
                <Database className="w-4 h-4 mr-2 text-blue-600" />
                向量数据库配置
              </h3>
              <div className="space-y-3">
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
          )}

          {/* 金融缩写类别选择 */}
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-700 mb-3">金融缩写类别</h3>
            <div className="space-y-2">
              {[
                ['investment', '投资术语', 'ETF、IPO、ROI等'],
                ['banking', '银行术语', 'APR、CD、FDIC等'],
                ['insurance', '保险术语', 'P&C、UL、WL等'],
                ['securities', '证券术语', 'SPY、QQQ、T-bond等'],
                ['derivatives', '衍生品术语', 'Call、Put、Futures等'],
                ['riskManagement', '风险管理', 'VaR、CVaR、Stress Test等'],
                ['accounting', '会计术语', 'EBITDA、P&L、Balance Sheet等'],
                ['taxation', '税务术语', 'IRS、W-2、1099等'],
                ['compliance', '合规术语', 'KYC、AML、GDPR等'],
              ].map(([key, label, examples]) => (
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
                    <p className="text-xs text-gray-500 mt-1">{examples}</p>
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
          <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 mb-6 rounded-md" role="alert">
            <p className="font-bold mb-2">扩展结果：</p>
            <pre className="whitespace-pre-wrap text-sm bg-white p-3 rounded border overflow-x-auto">{result}</pre>
          </div>
        </div>
      )}

      <div className="flex items-center text-amber-700 bg-amber-100 p-4 rounded-md mt-6">
        <AlertCircle className="mr-2 flex-shrink-0" />
        <span className="text-sm">
          系统将自动识别文本中的金融缩写，并提供完整的中文术语解释。支持多种展开方法和金融类别配置，确保准确性和专业性。
        </span>
      </div>
    </div>
  );
};

export default AbbrPage; 