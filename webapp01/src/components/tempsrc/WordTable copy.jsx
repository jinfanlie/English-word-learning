import React, { useState } from 'react';
import AudioRecorder from './AudioRecorder';
import axios from 'axios';

const WordTable = ({ 
  words, 
  showEnglish, 
  showChinese,
  onRefresh,
  onUpdateWordAudio // 接收更新函数
}) => {
  const [selectedWords, setSelectedWords] = useState([]);
  
  // 确保 words 总是数组
  const safeWords = Array.isArray(words) ? words : [];


  // 处理单词选择/取消选择
  const handleSelectWord = (id) => {
    setSelectedWords(prev => 
      prev.includes(id) 
        ? prev.filter(wordId => wordId !== id) 
        : [...prev, id]
    );
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedWords.length === safeWords.length && safeWords.length > 0) {
      setSelectedWords([]);
    } else {
      setSelectedWords(safeWords.map(word => word.id));
    }
  };

  // 处理生词本操作（添加/删除）
    const handleVocabAction = async (action) => {
    if (selectedWords.length === 0) return;
    
    try {
        // 修改为使用 FormData 或 application/x-www-form-urlencoded
        const formData = new FormData();
        formData.append('action', action);
        selectedWords.forEach(id => formData.append('wordIds', id));
        
        await axios.post('/api/manage-vocab', formData, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        });
        
        alert(`${action === 'add' ? '添加到' : '从'}生词本成功！`);
        setSelectedWords([]);
        if (onRefresh) onRefresh();
    } catch (error) {
        console.error('操作失败:', error);
        alert(`操作失败: ${error.response?.data || error.message}`);
    }
    };

  // 更新音频文件
    const handleUpdateAudio = async (wordId, audioBlob) => {
        const formData = new FormData();
        formData.append('file', audioBlob, `audio_${wordId}_${Date.now()}.webm`);
        
        try {
        const response = await axios.post(`/api/update-audio/${wordId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        // 确保获取完整URL
        let fileUrl = response.data.fileUrl;
        
        // 如果返回的是相对路径，添加基础URL
        if (!fileUrl.startsWith('http')) {
            fileUrl = `http://localhost:8080${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;
        }
        
        // 调用父组件传递的函数更新音频路径
        if (onUpdateWordAudio) {
            onUpdateWordAudio(wordId, fileUrl);
        }
        
       // alert('音频更新成功！');
        } catch (error) {
        console.error('音频上传失败:', error);
        alert(`音频更新失败: ${error.response?.data?.message || error.message}`);
        }
    };

  return (
    <div className="word-table-container">
      {/* 操作按钮组 */}
      <div className="table-actions">
        <button 
          onClick={() => handleVocabAction('add')}
          disabled={selectedWords.length === 0}
          className="btn btn-add"
        >
          添加到生词本 ({selectedWords.length})
        </button>
        <button 
          onClick={() => handleVocabAction('remove')}
          disabled={selectedWords.length === 0}
          className="btn btn-remove"
        >
          从生词本删除 ({selectedWords.length})
        </button>
      </div>

      {/* 单词表格 */}
      {safeWords.length > 0 ? (
        <table className="word-table">
          <thead>
            <tr>
              <th>
                <input 
                  type="checkbox"
                  checked={selectedWords.length === safeWords.length && safeWords.length > 0}
                  onChange={toggleSelectAll}
                  aria-label="全选/取消全选"
                />
              </th>
              {showEnglish && <th>英文单词</th>}
              {showChinese && <th>中文意思</th>}
              <th>例句</th>
              <th>类型</th>
              <th>音频</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {safeWords.map(word => (
              <tr key={word.id} className={selectedWords.includes(word.id) ? 'selected-row' : ''}>
                <td>
                  <input 
                    type="checkbox"
                    checked={selectedWords.includes(word.id)}
                    onChange={() => handleSelectWord(word.id)}
                  />
                </td>
                
                {showEnglish && (
                  <td className="english-column">
                    <div className="word-text">{word.englishWord}</div>
                  </td>
                )}
                
                {showChinese && (
                  <td className="chinese-column">
                    {word.chineseMeaning}
                  </td>
                )}
                
                <td className="example-column">
                  {word.exampleSentence}
                </td>
                
                <td className="type-column">
                  {word.type === 'word' ? '单词' : '语法'}
                </td>
                
                <td className="audio-column">
                  {word.audioPath ? (
                    <audio controls>
                      <source src={word.audioPath} type="audio/mpeg" />
                      您的浏览器不支持音频元素
                    </audio>
                  ) : (
                    <span className="no-audio">无音频</span>
                  )}
                </td>
                
                <td className="action-column">
                  <AudioRecorder 
                    onRecordingComplete={(audioBlob) => 
                      handleUpdateAudio(word.id, audioBlob)
                    } 
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <p>未找到单词数据</p>
          <button onClick={onRefresh} className="btn-refresh">重新加载</button>
        </div>
      )}
    </div>
  );
};

export default WordTable;