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

  // ... [其他函数保持不变] ...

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
      
      alert('音频更新成功！');
    } catch (error) {
      console.error('音频上传失败:', error);
      alert(`音频更新失败: ${error.response?.data?.message || error.message}`);
    }
  };

  // ... [其他代码保持不变] ...
  
  return (
    <div className="word-table-container">
      {/* 操作按钮组 */}
      <div className="table-actions">
        <button 
          onClick={() => handleVocabAction('add')}
          disabled={selectedWords.length === 0}
        >
          添加到生词本 ({selectedWords.length})
        </button>
        <button 
          onClick={() => handleVocabAction('remove')}
          disabled={selectedWords.length === 0}
        >
          从生词本删除 ({selectedWords.length})
        </button>
      </div>

      {/* 单词表格 */}
      <table className="word-table">
        <thead>
          <tr>
            <th>
              <input 
                type="checkbox"
                checked={selectedWords.length === safeWords.length && safeWords.length > 0}
                onChange={toggleSelectAll}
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
            <tr key={word.id} className={selectedWords.includes(word.id) ? 'selected' : ''}>
              {/* 选择框 */}
              <td>
                <input 
                  type="checkbox"
                  checked={selectedWords.includes(word.id)}
                  onChange={() => handleSelectWord(word.id)}
                />
              </td>
              
              {/* 英文列（可隐藏） */}
              {showEnglish && (
                <td className="english-column">
                  <div className="word-text">{word.englishWord}</div>
                  {word.exampleSentence && (
                    <div className="example-sentence">
                      {word.exampleSentence}
                    </div>
                  )}
                </td>
              )}
              
              {/* 中文列（可隐藏） */}
              {showChinese && (
                <td className="chinese-column">
                  {word.chineseMeaning}
                </td>
              )}
              
              {/* 固定列：类型 */}
              <td>{word.type === 'word' ? '单词' : '语法'}</td>
              
              {/* 音频列 */}
              <td className="audio-column">
                {word.audioPath ? (
                  <div>
                    <audio controls>
                      <source 
                        src={word.audioPath} 
                        type={word.audioPath.endsWith('.webm') ? 'audio/webm' : 'audio/mpeg'} 
                      />
                    </audio>
                    <div style={{ fontSize: '10px', color: '#666', marginTop: '5px' }}>
                      {word.audioPath}
                    </div>
                  </div>
                ) : (
                  <span className="no-audio">无音频</span>
                )}
              </td>
              
              {/* 操作列 */}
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
      
      {/* 空状态提示 */}
      {safeWords.length === 0 && (
        <div className="empty-state">
          <p>未找到单词数据</p>
          <button onClick={onRefresh}>重新加载</button>
        </div>
      )}
    </div>
  );
};

export default WordTable;