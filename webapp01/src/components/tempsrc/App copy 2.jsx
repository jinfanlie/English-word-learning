import React, { useState, useEffect } from 'react';
import WordTable from './components/WordTable';
import axios from 'axios';
import './App.css';

function App() {
  const [type, setType] = useState('word');
  const [count, setCount] = useState(10);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showChinese, setShowChinese] = useState(true);
  const [words, setWords] = useState([]); // 定义 words 状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 修正音频路径的函数
  const fixAudioPath = (word) => {
    if (!word.audioPath) return word;
    
    // 如果路径已经是正确的后端路径，直接返回
    if (word.audioPath.includes('http://localhost:8080/api/uploads/')) {
      return word;
    }
    
    // 提取文件名
    const fileName = word.audioPath.split('/').pop();
    
    // 构建正确的后端路径
    return {
      ...word,
      audioPath: `http://localhost:8080/api/uploads/${fileName}`
    };
  };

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
      
      // 修正所有单词的音频路径
      const fixedWords = response.data.map(fixAudioPath);
      setWords(fixedWords);
    } catch (err) {
      console.error('获取单词数据错误:', err);
      setError(`获取单词数据失败: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 更新单词音频路径的函数
  const updateWordAudioPath = (wordId, newAudioPath) => {
    setWords(prevWords => 
      prevWords.map(word => 
        word.id === wordId 
          ? { ...word, audioPath: newAudioPath } 
          : word
      )
    );
  };

  // 刷新数据
  const refreshData = () => {
    fetchWords('random');
  };

  // 组件挂载时加载初始数据
  useEffect(() => {
    fetchWords('random');
  }, []);

  return (
    <div >
      <h3>英语单词本</h3>
      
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
      </div>

      <div className="actions">
  
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={refreshData}>重试</button>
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
          onRefresh={refreshData}
          onUpdateWordAudio={updateWordAudioPath} // 传递更新函数
        />
      )}
    </div>
  );
}

export default App;