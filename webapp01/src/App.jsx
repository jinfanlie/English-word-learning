import React, { useState, useEffect } from 'react';
import WordTable from './components/WordTable';
import AddWordModal from './components/AddWordModal';
import SearchWords from './components/SearchWords'; // 新增搜索组件
import axios from 'axios';
import './App.css';

// 添加朗读函数
const speakText = (text, lang = 'en-US') => {
  console.log('朗读文本:', text);
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9; // 稍微放慢语速
    window.speechSynthesis.speak(utterance);
  } else {
    alert('您的浏览器不支持文本朗读功能');
  }
};

function App() {
  const [type, setType] = useState('word');
  const [count, setCount] = useState(1000);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showChinese, setShowChinese] = useState(true);
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchMode, setSearchMode] = useState(false); // 搜索模式状态
  const [searchResults, setSearchResults] = useState([]); // 搜索结果

  // 修正音频路径的函数
  const fixAudioPath = (word) => {
    if (!word.audioPath) return word;
    if (word.audioPath.includes('http://localhost:8080/api/uploads/')) {
      return word;
    }
    const fileName = word.audioPath.split('/').pop();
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
      
      const fixedWords = response.data.map(fixAudioPath);
      setWords(fixedWords);
      setSearchMode(false); // 退出搜索模式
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
        ? { 
            ...word, 
            audioPath: `${newAudioPath}?t=${Date.now()}` // 添加时间戳
          } 
        : word
    )
  );
};

  // 刷新数据
  const refreshData = () => {
    fetchWords('random');
  };

  // 添加新单词后的回调
  const handleWordsAdded = (newWords) => {
    setShowAddModal(false);
    setWords(prevWords => [...newWords, ...prevWords]);
    alert(`成功添加 ${newWords.length} 个单词！`);
  };

  // 处理搜索结果
  const handleSearchResults = (results) => {
    const fixedResults = results.map(fixAudioPath);
    setSearchResults(fixedResults);
    setSearchMode(true); // 进入搜索模式
  };

  // 更新单词后的回调
  const handleWordsUpdated = (updatedWords) => {
    // 更新搜索结果
    setSearchResults(prev => 
      prev.map(word => {
        const updated = updatedWords.find(w => w.id === word.id);
        return updated ? updated : word;
      })
    );
    
    // 更新主列表
    setWords(prevWords => 
      prevWords.map(word => {
        const updated = updatedWords.find(w => w.id === word.id);
        return updated ? updated : word;
      })
    );
    
    alert(`成功更新 ${updatedWords.length} 个单词！`);
  };

  // 组件挂载时加载初始数据
  useEffect(() => {
    fetchWords('random');
  }, []);

  return (
    <div className="app-container">
      <h1>英语单词本</h1>
      
      {/* 搜索组件 */}
      <SearchWords 
        onSearchResults={handleSearchResults} 
        onWordsUpdated={handleWordsUpdated}
      />
      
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
        
        <button 
          className="action-btn success"
          onClick={() => setShowAddModal(true)}
        >
          添加新单词
        </button>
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
          words={searchMode ? searchResults : words} 
          showEnglish={showEnglish}
          showChinese={showChinese}
          onRefresh={refreshData}
          onUpdateWordAudio={updateWordAudioPath}
          editable={searchMode} // 仅在搜索模式下可编辑
          onWordsUpdated={handleWordsUpdated} // 更新单词回调
          onSpeakWord={(word) => speakText(word.englishWord)}
          onSpeakExample={(example) => speakText(example)}
        />
      )}
      
      {/* 添加单词模态框 */}
      {showAddModal && (
        <AddWordModal 
          onClose={() => setShowAddModal(false)}
          onWordsAdded={handleWordsAdded}
        />
      )}
    </div>
  );
}

export default App;