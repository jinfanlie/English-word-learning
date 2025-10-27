import React, { useState, useEffect } from 'react';
import WordTable from './components/WordTable';
import axios from 'axios';
import './App.css';

function App() {
  const [type, setType] = useState('word');
  const [count, setCount] = useState(10);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showChinese, setShowChinese] = useState(true);
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 获取单词数据的函数
  const fetchWords = async (source) => {
    setLoading(true);
    setError(null);
    
    try {
      let response;
      if (source === 'random') {
        response = await axios.get(`/api/random-words?type=${type}&count=${count}`);
      } else {
        response = await axios.get(`/api/vocab-words?type=${type}&count=${count}`);
      }
      
      // 调试：打印API响应数据
      console.log('API响应数据:', response.data);
      
      // 确保数据是数组格式
      if (!Array.isArray(response.data)) {
        throw new Error('API返回的数据不是数组格式');
      }
      
      // 映射数据到前端需要的结构
      const formattedWords = response.data.map(item => ({
        id: item.id,
        englishWord: item.englishWord || item.word, // 兼容不同字段名
        chineseMeaning: item.chineseMeaning || item.meaning,
        exampleSentence: item.exampleSentence || item.example,
        type: item.type || 'word',
        audioPath: item.audioPath || item.audioUrl
      }));
      
      setWords(formattedWords);
    } catch (err) {
      console.error('获取单词数据错误:', err);
      setError(`获取单词数据失败: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时加载初始数据
  useEffect(() => {
    fetchWords('random');
  }, []);

  return (
    <div className="app-container">
      <h1>英语单词本</h1>
      
      <div className="controls">
        <div className="control-group">
          <label>
            类型:
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="word">单词</option>
              <option value="grammar">语法</option>
            </select>
          </label>
          
          <label>
            数量:
            <input 
              type="number" 
              value={count} 
              onChange={e => setCount(Number(e.target.value))}
              min="1" 
              max="50" 
            />
          </label>
        </div>
        
        <div className="display-controls">
          <button 
            className={`toggle-btn ${showEnglish ? 'active' : ''}`}
            onClick={() => setShowEnglish(!showEnglish)}
          >
            {showEnglish ? '隐藏英文' : '显示英文'}
          </button>
          
          <button 
            className={`toggle-btn ${showChinese ? 'active' : ''}`}
            onClick={() => setShowChinese(!showChinese)}
          >
            {showChinese ? '隐藏中文' : '显示中文'}
          </button>
        </div>
      </div>

      <div className="actions">
        <button 
          className="action-btn primary"
          onClick={() => fetchWords('random')}
          disabled={loading}
        >
          {loading ? '加载中...' : '随机生成单词'}
        </button>
        
        <button 
          className="action-btn secondary"
          onClick={() => fetchWords('vocab')}
          disabled={loading}
        >
          {loading ? '加载中...' : '从生词本生成'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => fetchWords('random')}>重试</button>
        </div>
      )}

      {loading ? (
        <div className="loading-indicator">
          <div className="spinner"></div>
          <p>正在加载单词数据...</p>
        </div>
      ) : (
        <WordTable 
          words={words} 
          showEnglish={showEnglish}
          showChinese={showChinese}
          onRefresh={() => fetchWords('random')}
        />
      )}
    </div>
  );
}

export default App;