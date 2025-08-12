import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';

const color_map = {
  'COMPANY': "#FF9800", // 公司 - 橙色
  'PRODUCT': "#E91E63", // 产品 - 粉红色
  'INDICATOR': "#FF0000", // 指标 - 红色
  'REGULATION': "#673AB7", // 法规 - 紫色
  'CURRENCY': "#3F51B5", // 货币 - 蓝色
  'MARKET': "#2196F3", // 市场 - 天蓝色
  'RISK': "#03A9F4", // 风险 - 浅蓝色
  'ACCOUNT': "#00BCD4", // 账户 - 青色
  'INSTRUMENT': "#009688", // 金融工具 - 绿色
  'PERSON': "#4CAF50", // 人名 - 深绿色
  'FUND': "#8BC34A", // 基金 - 浅绿色
  'BOND': "#CDDC39", // 债券 - 黄绿色
  'STOCK': "#FFC107", // 股票 - 黄色
  'OPTION': "#FF9800", // 期权 - 橙色
  'FUTURE': "#FF5722", // 期货 - 深橙色
  'INSURANCE': "#795548", // 保险 - 棕色
  'BANK': "#607D8B", // 银行 - 蓝灰色
  'SECURITIES': "#D32F2F", // 证券 - 深红色
  'INVESTMENT': "#C2185B", // 投资 - 深粉红色
  'TAX': "#7B1FA2", // 税务 - 深紫色
  'COMPLIANCE': "#512DA8", // 合规 - 深蓝色
  'DERIVATIVE': "#303F9F", // 衍生品 - 深蓝紫色
  'PORTFOLIO': "#1976D2", // 投资组合 - 蓝色
  'ASSET': "#0288D1", // 资产 - 浅蓝色
  'LIABILITY': "#0097A7", // 负债 - 青色
  'EQUITY': "#00796B", // 股权 - 深青色
  'REVENUE': "#388E3C", // 收入 - 绿色
  'EXPENSE': "#689F38", // 费用 - 浅绿色
  'PROFIT': "#AFB42B", // 利润 - 黄绿色
  'LOSS': "#FBC02D", // 损失 - 黄色
  'INTEREST': "#FFA000", // 利息 - 橙色
  'DIVIDEND': "#F57C00", // 股息 - 深橙色
  'YIELD': "#E64A19", // 收益率 - 深红色
  'VOLATILITY': "#5D4037", // 波动率 - 深棕色
  'LIQUIDITY': "#616161", // 流动性 - 灰色
  'OTHER_FINANCIAL': "#455A64", // 其他金融实体 - 深灰色
};

const NERPage = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [coloredResult, setColoredResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [entityTypes, setEntityTypes] = useState({
    company: false,
    product: false,
    indicator: false,
    regulation: false,
    allFinancialEntities: false,
  });
  const [options, setOptions] = useState({
    combineRelatedEntities: false,
  });

  const handleEntityTypeChange = (e) => {
    const { name, checked } = e.target;
    if (name === 'allFinancialEntities') {
      setEntityTypes({
        company: false,
        product: false,
        indicator: false,
        regulation: false,
        allFinancialEntities: checked,
      });
    } else {
      setEntityTypes({ ...entityTypes, [name]: checked });
    }
  };

  const handleOptionChange = (e) => {
    setOptions({ ...options, [e.target.name]: e.target.checked });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/ner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: input, options, entityTypes }),
      });
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
      setColoredResult(generateColoredResult(data.text, data.entities));
    } catch (error) {
      console.error('Error:', error);
      setResult('处理请求时发生错误。');
      setColoredResult('');
    }
    setIsLoading(false);
  };

  const generateColoredResult = (text, entities) => {
    let result = text;
    if (!entities || entities.length === 0) return text;
    
    entities.sort((a, b) => b.start - a.start);
    
    for (const entity of entities) {
      const color = color_map[entity.entity_group] || '#000000';
      let highlightedEntity;
      
      if (entity.entity_group === 'COMBINED_RELATED_ENTITIES' && entity.original_entities) {
        const [entity1, entity2] = entity.original_entities;
        highlightedEntity = `<span style="background-color: ${color}; padding: 2px; border-radius: 3px;">
          <span style="border-bottom: 2px solid ${color_map[entity1.entity_group] || '#000000'};">${entity1.word}</span> 
          <span style="border-bottom: 2px solid ${color_map[entity2.entity_group] || '#000000'};">${entity2.word}</span>
          <sub>${entity1.entity_group}+${entity2.entity_group}</sub>
        </span>`;
      } else {
        highlightedEntity = `<span style="background-color: ${color}; padding: 2px; border-radius: 3px;">
          ${entity.word}<sub>${entity.entity_group}</sub>
        </span>`;
      }
      
      result = result.slice(0, entity.start) + highlightedEntity + result.slice(entity.end);
    }
    
    return result;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-blue-800">金融实体识别 💰</h1>
      
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">输入金融文本</h2>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="请输入需要进行实体识别的金融文本，例如：'中国平安保险股份有限公司发布了2024年第一季度财报，净利润同比增长15%，主要受益于寿险业务和投资业务的良好表现。'"
        />
        
        <h3 className="text-lg font-semibold mb-3 mt-4 text-gray-700">金融实体类型</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              name="company"
              checked={entityTypes.company}
              onChange={handleEntityTypeChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm">公司</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              name="product"
              checked={entityTypes.product}
              onChange={handleEntityTypeChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm">产品</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              name="indicator"
              checked={entityTypes.indicator}
              onChange={handleEntityTypeChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm">指标</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              name="regulation"
              checked={entityTypes.regulation}
              onChange={handleEntityTypeChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm">法规</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer col-span-2 md:col-span-4">
            <input
              type="checkbox"
              name="allFinancialEntities"
              checked={entityTypes.allFinancialEntities}
              onChange={handleEntityTypeChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium">识别所有金融实体类型</span>
          </label>
        </div>

        <h3 className="text-lg font-semibold mb-3 text-gray-700">高级选项</h3>
        <div className="mb-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              name="combineRelatedEntities"
              checked={options.combineRelatedEntities}
              onChange={handleOptionChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm">合并相关实体（如公司+产品）</span>
          </label>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className={`bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors ${
            isLoading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isLoading ? '识别中...' : '识别金融实体'}
        </button>
      </div>

      {coloredResult && (
        <div className="bg-white shadow-md rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">识别结果</h2>
          <div 
            dangerouslySetInnerHTML={{ __html: coloredResult }} 
            className="p-4 bg-gray-50 rounded-md"
            style={{
              lineHeight: '2',
              wordBreak: 'break-word'
            }}
          />
        </div>
      )}

      {result && (
        <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 mb-6 rounded-md" role="alert">
          <p className="font-bold mb-2">API 返回结果：</p>
          <pre className="text-sm overflow-x-auto">{result}</pre>
        </div>
      )}

      <div className="flex items-center text-amber-700 bg-amber-100 p-4 rounded-md">
        <AlertCircle className="mr-2 flex-shrink-0" />
        <span className="text-sm">
          系统将自动识别文本中的金融实体，包括公司名称、金融产品、经济指标、法规政策、货币类型、市场信息、风险类型、账户类型、金融工具和人员等。
        </span>
      </div>
    </div>
  );
};

export default NERPage;