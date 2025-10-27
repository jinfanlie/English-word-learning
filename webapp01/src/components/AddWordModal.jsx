import React, { useState } from 'react';
import axios  from "axios"; 
import './AddWordModal.css'
const AddWordModal = ({ onClose, onWordsAdded }) => {
  // 单词表单状态 - 初始包含5个空单词
  const [words, setWords] = useState([
    { english: '', chinese: '', example: '', type: 'word', audio: null },
    { english: '', chinese: '', example: '', type: 'word', audio: null },
    { english: '', chinese: '', example: '', type: 'word', audio: null },
    { english: '', chinese: '', example: '', type: 'word', audio: null },
    { english: '', chinese: '', example: '', type: 'word', audio: null }
  ]);
  
  const [errors, setErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 处理表单字段变化
  const handleInputChange = (index, field, value) => {
    const newWords = [...words];
    newWords[index][field] = value;
    setWords(newWords);
    
    // 清除该字段的错误
    if (errors[index]?.[field]) {
      const newErrors = [...errors];
      delete newErrors[index][field];
      setErrors(newErrors);
    }
  };
  
  // 添加更多单词表单
  const addMoreWords = () => {
    setWords([
      ...words,
      ...Array(5).fill().map(() => (
        { english: '', chinese: '', example: '', type: 'word', audio: null }
      ))
    ]);
  };
  
  // 验证表单
  const validateForm = () => {
    const newErrors = [];
    let hasError = false;
    
    words.forEach((word, index) => {
      const wordErrors = {};
      
      // 如果所有字段都为空，跳过验证
      if (!word.english && !word.chinese && !word.example) return;
      
      if (!word.english.trim()) {
        wordErrors.english = '英文单词不能为空';
        hasError = true;
      }
      
      if (!word.chinese.trim()) {
        wordErrors.chinese = '中文意思不能为空';
        hasError = true;
      }
      
      if (Object.keys(wordErrors).length > 0) {
        newErrors[index] = wordErrors;
      }
    });
    
    setErrors(newErrors);
    return !hasError;
  };
  
  // 提交表单
  const handleSubmit = async (action) => {
    const formData = new FormData();
        formData.append('action', action);
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
        try {
        // 过滤有效单词
        const validWords = words.filter(word => 
        word.english.trim() || word.chinese.trim() || word.example.trim()
        ).map(word => ({
        englishWord: word.english,
        chineseMeaning: word.chinese,
        exampleSentence: word.example,
        type: word.type
        }));
        
        if (validWords.length === 0) {
        alert('请至少填写一个单词');
        return;
        }
        
        // 发送数据到后端 - 修改这里
        console.log("words:",JSON.stringify({ words: validWords }))
        const response = await axios.post('/api/words', 
        JSON.stringify({ words: validWords }), // 序列化为 JSON
        {
            headers: {
            'Content-Type': 'application/json' // 修改 Content-Type
            }
        }
        );
        
        // 调用父组件回调
        onWordsAdded(response.data);
    } catch (error) {
        // ... 错误处理 ...
    }
    };
  
  // 渲染单个单词表单
  const renderWordForm = (word, index) => {
    const wordErrors = errors[index] || {};
    
    // 如果所有字段都为空且不是前5个，不显示
    if (index >= 5 && 
        !word.english && 
        !word.chinese && 
        !word.example) {
      return null;
    }
    
    return (
      <div key={index} className="word-form">
        <h3>单词 #{index + 1}</h3>
        
        <div className="form-group">
          <label>
            英文单词 *
            <input
              type="text"
              value={word.english}
              onChange={(e) => handleInputChange(index, 'english', e.target.value)}
              className={wordErrors.english ? 'error' : ''}
            />
            {wordErrors.english && <span className="error-message">{wordErrors.english}</span>}
          </label>
        </div>
        
        <div className="form-group">
          <label>
            中文意思 *
            <input
              type="text"
              value={word.chinese}
              onChange={(e) => handleInputChange(index, 'chinese', e.target.value)}
              className={wordErrors.chinese ? 'error' : ''}
            />
            {wordErrors.chinese && <span className="error-message">{wordErrors.chinese}</span>}
          </label>
        </div>
        
        <div className="form-group">
          <label>
            例句
            <textarea
              value={word.example}
              onChange={(e) => handleInputChange(index, 'example', e.target.value)}
              rows="2"
            />
          </label>
        </div>
        
        <div className="form-group">
          <label>
            类型
            <select
              value={word.type}
              onChange={(e) => handleInputChange(index, 'type', e.target.value)}
            >
              <option value="word">单词</option>
              <option value="grammar">语法</option>
            </select>
          </label>
        </div>
        
        
      </div>
    );
  };

  return (
    <div className="modal-overlay">
      <div className="add-word-modal">
        <div className="modal-header">
          <h4>添加新单词</h4>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body">
          <div className="instructions">
            <p>填写以下表格添加新单词。标有 * 的字段为必填项。</p>
            <p>您可以一次添加多个单词，点击"添加更多单词"可添加更多表单。</p>
          </div>
          
          <div className="word-forms-container">
            {words.map((word, index) => renderWordForm(word, index))}
          </div>
          
          <button className="add-more-btn" onClick={addMoreWords}>
            添加更多单词（+5）
          </button>
        </div>
        
        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose} disabled={isSubmitting}>
            取消
          </button>
          <button 
            className="submit-btn" 
            onClick={() => handleSubmit('add')}
            disabled={isSubmitting}
          >
            {isSubmitting ? '提交中...' : '提交单词'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddWordModal;