import React, { useState } from 'react';
import axios from 'axios';
import './SearchWords.css'

const SearchWords = ({ onSearchResults, onWordsUpdated }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('both'); // both, english, chinese
  const [isSearching, setIsSearching] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedWords, setSelectedWords] = useState([]);
  const [editValues, setEditValues] = useState({});

  // 执行搜索
  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    
    try {
      const response = await axios.get('/api/search-words', {
        params: {
          term: searchTerm,
          type: searchType
        }
      });
      
      onSearchResults(response.data);
    } catch (error) {
      console.error('搜索失败:', error);
      alert(`搜索失败: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSearching(false);
    }
  };

  // 开始编辑模式
  const startEditing = () => {
    setEditing(true);
  };

  // 保存编辑
  const saveEdits = async () => {
    if (Object.keys(editValues).length === 0) {
      alert('没有修改内容');
      return;
    }
    
    try {
      // 准备更新数据
      const updates = Object.keys(editValues).map(wordId => ({
        id: wordId,
        ...editValues[wordId]
      }));
      
      const response = await axios.put('/api/update-words', updates);
      
      onWordsUpdated(response.data);
      setEditing(false);
      setEditValues({});
    } catch (error) {
      console.error('更新失败:', error);
      alert(`更新失败: ${error.response?.data?.message || error.message}`);
    }
  };

  // 取消编辑
  const cancelEditing = () => {
    setEditing(false);
    setEditValues({});
  };

  // 处理输入变化
  const handleInputChange = (wordId, field, value) => {
    setEditValues(prev => ({
      ...prev,
      [wordId]: {
        ...(prev[wordId] || {}),
        [field]: value
      }
    }));
  };

  // 处理单词选择
  const toggleSelectWord = (wordId) => {
    setSelectedWords(prev => 
      prev.includes(wordId) 
        ? prev.filter(id => id !== wordId) 
        : [...prev, wordId]
    );
  };

  // 删除选中的单词
  const deleteSelectedWords = async () => {
    if (selectedWords.length === 0) return;
    
    if (!window.confirm(`确定要删除选中的 ${selectedWords.length} 个单词吗？`)) {
      return;
    }
    
    try {
      await axios.delete('/api/delete-words', {
        data: { wordIds: selectedWords }
      });
      
      // 更新搜索结果
      onWordsUpdated(selectedWords.map(id => ({ id, deleted: true })));
      setSelectedWords([]);
      alert(`成功删除 ${selectedWords.length} 个单词`);
    } catch (error) {
      console.error('删除失败:', error);
      alert(`删除失败: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="search-container">
      <div className="search-controls">
        <div className="search-input-group">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="输入单词或中文意思..."
            className="search-input"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="search-type-select"
          >
            <option value="both">英文+中文</option>
            <option value="english">仅英文</option>
            <option value="chinese">仅中文</option>
          </select>
          
          <button 
            className="search-btn"
            onClick={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? '搜索中...' : '搜索单词'}
          </button>
        </div>
      </div>
      
      {editing ? (
        <div className="edit-controls">
          <button className="save-btn" onClick={saveEdits}>
            保存更改
          </button>
          <button className="cancel-btn" onClick={cancelEditing}>
            取消编辑
          </button>
        </div>
      ) : (
        <div className="action-controls">
          <button className="edit-btn" onClick={startEditing}>
            编辑搜索结果
          </button>
          <button 
            className="delete-btn"
            onClick={deleteSelectedWords}
            disabled={selectedWords.length === 0}
          >
            删除选中单词 ({selectedWords.length})
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchWords;