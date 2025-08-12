#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
金融领域向量数据库构建工具
使用万条金融标准术语.csv文件构建Milvus向量数据库
"""

import os
import sys
import pandas as pd
import numpy as np
from pymilvus import connections, Collection, FieldSchema, CollectionSchema, DataType, utility
import logging
from sentence_transformers import SentenceTransformer
import time

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.embedding_factory import create_embedding_function, get_embedding_dimension
from utils.embedding_config import EmbeddingConfig

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class FinancialDatabaseBuilder:
    def __init__(self, 
                 csv_file_path="万条金融标准术语.csv",
                 collection_name="financial_concepts",
                 db_name="financial_bge_m3"):
        """
        初始化金融数据库构建器
        
        Args:
            csv_file_path: 金融术语CSV文件路径
            collection_name: Milvus集合名称
            db_name: 数据库名称
        """
        self.csv_file_path = csv_file_path
        self.collection_name = collection_name
        self.db_name = db_name
        
        # 嵌入模型配置
        self.embedding_config = EmbeddingConfig(
            provider="huggingface",
            model_name="BAAI/bge-m3",
            max_length=512,
            device="cpu"
        )
        
        # 连接Milvus
        self.connect_milvus()
        
    def connect_milvus(self, host="localhost", port="19530"):
        """连接到Milvus服务器"""
        try:
            connections.connect(
                alias="default",
                host=host,
                port=port
            )
            logger.info(f"成功连接到Milvus服务器 {host}:{port}")
        except Exception as e:
            logger.error(f"连接Milvus失败: {e}")
            raise
    
    def load_financial_terms(self):
        """加载金融术语数据"""
        try:
            # 读取CSV文件
            df = pd.read_csv(self.csv_file_path, encoding='utf-8')
            logger.info(f"成功加载金融术语数据，共 {len(df)} 条记录")
            
            # 检查数据结构
            logger.info(f"数据列: {list(df.columns)}")
            logger.info(f"前5行数据预览:")
            logger.info(df.head())
            
            return df
        except Exception as e:
            logger.error(f"加载金融术语数据失败: {e}")
            raise
    
    def create_collection(self):
        """创建Milvus集合"""
        try:
            # 检查集合是否已存在
            if utility.has_collection(self.collection_name):
                logger.info(f"集合 {self.collection_name} 已存在，正在删除...")
                utility.drop_collection(self.collection_name)
            
            # 定义字段模式
            fields = [
                FieldSchema(name="id", dtype=DataType.INT64, is_primary=True, auto_id=True),
                FieldSchema(name="term_id", dtype=DataType.VARCHAR, max_length=100),
                FieldSchema(name="term_name", dtype=DataType.VARCHAR, max_length=500),
                FieldSchema(name="category", dtype=DataType.VARCHAR, max_length=100),
                FieldSchema(name="definition", dtype=DataType.VARCHAR, max_length=2000),
                FieldSchema(name="synonyms", dtype=DataType.VARCHAR, max_length=1000),
                FieldSchema(name="related_terms", dtype=DataType.VARCHAR, max_length=1000),
                FieldSchema(name="embedding", dtype=DataType.FLOAT_VECTOR, dim=1024)
            ]
            
            schema = CollectionSchema(fields, description="金融标准术语向量数据库")
            collection = Collection(self.collection_name, schema)
            
            # 创建索引
            index_params = {
                "metric_type": "COSINE",
                "index_type": "IVF_FLAT",
                "params": {"nlist": 128}
            }
            collection.create_index(field_name="embedding", index_params=index_params)
            
            logger.info(f"成功创建集合 {self.collection_name}")
            return collection
            
        except Exception as e:
            logger.error(f"创建集合失败: {e}")
            raise
    
    def generate_embeddings(self, terms):
        """生成术语的向量嵌入"""
        try:
            logger.info("正在生成术语向量嵌入...")
            
            # 创建嵌入函数
            embedding_function = create_embedding_function(self.embedding_config)
            
            # 准备文本数据
            texts = []
            for _, row in terms.iterrows():
                # 组合术语名称、类别和定义
                text = f"{row['term_name']} {row.get('category', '')} {row.get('definition', '')}"
                texts.append(text.strip())
            
            # 生成嵌入
            embeddings = embedding_function(texts)
            
            logger.info(f"成功生成 {len(embeddings)} 个向量嵌入")
            return embeddings
            
        except Exception as e:
            logger.error(f"生成向量嵌入失败: {e}")
            raise
    
    def insert_data(self, collection, terms, embeddings):
        """插入数据到集合"""
        try:
            logger.info("正在插入数据到集合...")
            
            # 准备插入数据
            data = []
            for i, (_, row) in enumerate(terms.iterrows()):
                data.append([
                    str(row.get('term_id', f"TERM_{i:06d}")),
                    row['term_name'],
                    row.get('category', '通用'),
                    row.get('definition', ''),
                    row.get('synonyms', ''),
                    row.get('related_terms', ''),
                    embeddings[i].tolist()
                ])
            
            # 插入数据
            collection.insert(data)
            collection.flush()
            
            logger.info(f"成功插入 {len(data)} 条记录")
            
        except Exception as e:
            logger.error(f"插入数据失败: {e}")
            raise
    
    def build_database(self):
        """构建完整的金融术语数据库"""
        try:
            logger.info("开始构建金融术语向量数据库...")
            
            # 1. 加载数据
            terms = self.load_financial_terms()
            
            # 2. 创建集合
            collection = self.create_collection()
            
            # 3. 生成向量嵌入
            embeddings = self.generate_embeddings(terms)
            
            # 4. 插入数据
            self.insert_data(collection, terms, embeddings)
            
            # 5. 加载集合
            collection.load()
            
            # 6. 统计信息
            logger.info(f"数据库构建完成！")
            logger.info(f"集合名称: {self.collection_name}")
            logger.info(f"记录数量: {collection.num_entities}")
            logger.info(f"向量维度: {len(embeddings[0])}")
            
            return collection
            
        except Exception as e:
            logger.error(f"构建数据库失败: {e}")
            raise
    
    def test_search(self, collection, query="股票投资", top_k=5):
        """测试搜索功能"""
        try:
            logger.info(f"测试搜索功能，查询: '{query}'")
            
            # 生成查询向量
            embedding_function = create_embedding_function(self.embedding_config)
            query_embedding = embedding_function([query])
            
            # 搜索
            search_params = {
                "metric_type": "COSINE",
                "params": {"nprobe": 10}
            }
            
            results = collection.search(
                data=query_embedding,
                anns_field="embedding",
                param=search_params,
                limit=top_k,
                output_fields=["term_name", "category", "definition"]
            )
            
            logger.info("搜索结果:")
            for i, hits in enumerate(results):
                for j, hit in enumerate(hits):
                    logger.info(f"  {j+1}. {hit.entity.get('term_name')} "
                              f"({hit.entity.get('category')}) - "
                              f"相似度: {hit.score:.4f}")
            
            return results
            
        except Exception as e:
            logger.error(f"测试搜索失败: {e}")
            raise

def main():
    """主函数"""
    try:
        # 检查CSV文件是否存在
        csv_file = "万条金融标准术语.csv"
        if not os.path.exists(csv_file):
            logger.error(f"CSV文件不存在: {csv_file}")
            logger.info("请确保CSV文件在当前目录下")
            return
        
        # 创建数据库构建器
        builder = FinancialDatabaseBuilder(
            csv_file_path=csv_file,
            collection_name="financial_concepts",
            db_name="financial_bge_m3"
        )
        
        # 构建数据库
        collection = builder.build_database()
        
        # 测试搜索功能
        builder.test_search(collection, "股票投资")
        builder.test_search(collection, "风险管理")
        builder.test_search(collection, "债券收益率")
        
        logger.info("金融术语向量数据库构建完成！")
        
    except Exception as e:
        logger.error(f"程序执行失败: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
