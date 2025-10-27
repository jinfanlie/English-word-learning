import React, { useState } from 'react';
import AudioRecorder from './AudioRecorder';
import axios from 'axios';

const WordTable = ({ 
  words, 
  showEnglish, 
  showChinese,
  onRefresh,
  onUpdateWordAudio,
  editable = false, // 新增可编辑属性
  onWordsUpdated // 新增更新回调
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
      await axios.post('/api/manage-vocab', {
        action,
        wordIds: selectedWords
      });
      alert(`${action === 'add' ? '添加到' : '从'}生词本成功！`);
      setSelectedWords([]);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('操作失败:', error);
      alert(`操作失败: ${error.response?.data?.message || error.message}`);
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
      
      alert('音频更新成功！');
    } catch (error) {
      console.error('音频上传失败:', error);
      alert(`音频更新失败: ${error.response?.data?.message || error.message}`);
    }
  };

  // 处理可编辑字段变化
  const handleFieldChange = (wordId, field, value) => {
    // 在可编辑模式下，这个函数会由SearchWords组件处理
    // 这里不需要实现，因为编辑功能在SearchWords组件中
  };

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
            {console.log("xuanze1:")}
            <th>
            {editable && <th>选择</th>}
            
              <input 
                type="radio"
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
              {/* 选择框 - 仅在编辑模式显示 */}
              {/*editable && ()*/}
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
                  {editable ? (
                    <input
                      type="text"
                      value={word.englishWord}
                      onChange={(e) => handleFieldChange(word.id, 'englishWord', e.target.value)}
                      className="editable-field"
                    />
                  ) : (
                    <div className="word-text">{word.englishWord}</div>
                  )}
                </td>
              )}
              
              {/* 中文列（可隐藏） */}
              {showChinese && (
                <td className="chinese-column">
                  {editable ? (
                    <input
                      type="text"
                      value={word.chineseMeaning}
                      onChange={(e) => handleFieldChange(word.id, 'chineseMeaning', e.target.value)}
                      className="editable-field"
                    />
                  ) : (
                    word.chineseMeaning
                  )}
                </td>
              )}
              
              {/* 例句列 */}
              <td className="example-column">
                {editable ? (
                  <textarea
                    value={word.exampleSentence || ''}
                    onChange={(e) => handleFieldChange(word.id, 'exampleSentence', e.target.value)}
                    className="editable-field"
                    rows="2"
                  />
                ) : (
                  word.exampleSentence
                )}
              </td>
              
              {/* 类型列 */}
              <td className="type-column">
                {editable ? (
                  <select
                    value={word.type}
                    onChange={(e) => handleFieldChange(word.id, 'type', e.target.value)}
                    className="editable-field"
                  >
                    <option value="word">单词</option>
                    <option value="grammar">语法</option>
                  </select>
                ) : (
                  word.type === 'word' ? '单词' : '语法'
                )}
              </td>
              
              {/* 音频列 */}
              <td className="audio-column">
                  {word.audioPath ? (
                    <audio 
                      controls 
                      key={word.audioPath + Date.now()}
                      style={{
                        width: '30px',  // 设置宽度
                        height: '30px',  // 设置高度
                      }}
                    >
                      <source 
                        src={`${word.audioPath}?t=${Date.now()}`} 
                        type={word.audioPath.endsWith('.webm') ? 'audio/webm' : 'audio/mpeg'} 
                      />
                    </audio>
                  ) : (
                    <span className="no-audio">无</span>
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