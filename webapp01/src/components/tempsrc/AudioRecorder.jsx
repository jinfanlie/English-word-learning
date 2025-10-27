import React, { useState, useRef } from 'react';

const AudioRecorder = ({ onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const mediaStreamRef = useRef(null); // 用于保存媒体流引用

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream; // 保存引用以便后续停止
      
      // 尝试使用MP3编码，但注意浏览器支持情况
      const options = { 
        mimeType: 'audio/webm;codecs=opus' // 大多数浏览器支持
      };
      
      mediaRecorder.current = new MediaRecorder(stream, options);
      
      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunks.current.push(e.data);
        }
      };
      
      mediaRecorder.current.onstop = () => {
        // 使用正确的MIME类型创建Blob
        const mimeType = mediaRecorder.current.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunks.current, { type: mimeType });
        
        // 测试播放录制的音频
        testRecording(audioBlob);
        
        // 传递给父组件
        onRecordingComplete(audioBlob);
        
        // 清理
        audioChunks.current = [];
        
        // 停止所有媒体轨道
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(track => track.stop());
          mediaStreamRef.current = null;
        }
      };
      
      mediaRecorder.current.start();
      setIsRecording(true);
      
    } catch (error) {
      console.error('无法访问麦克风:', error);
      alert('无法访问麦克风，请检查权限设置');
    }
  };

  // 测试播放录制的音频
  const testRecording = (audioBlob) => {
    const audioUrl = URL.createObjectURL(audioBlob);
    const testAudio = new Audio(audioUrl);
    
    // 创建测试播放器UI
    const testPlayer = document.createElement('div');
    testPlayer.style.position = 'fixed';
    testPlayer.style.bottom = '20px';
    testPlayer.style.right = '20px';
    testPlayer.style.backgroundColor = '#f0f0f0';
    testPlayer.style.padding = '10px';
    testPlayer.style.borderRadius = '5px';
    testPlayer.style.zIndex = '1000';
    testPlayer.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
    
    const playButton = document.createElement('button');
    playButton.textContent = '测试播放录音';
    playButton.style.marginRight = '10px';
    playButton.style.padding = '5px 10px';
    
    const closeButton = document.createElement('button');
    closeButton.textContent = '关闭';
    closeButton.style.padding = '5px 10px';
    
    playButton.onclick = () => {
      testAudio.play().catch(e => {
        console.error("测试播放失败:", e);
        alert("测试播放失败: " + e.message);
      });
    };
    
    closeButton.onclick = () => {
      document.body.removeChild(testPlayer);
      URL.revokeObjectURL(audioUrl); // 释放内存
    };
    
    testPlayer.appendChild(playButton);
    testPlayer.appendChild(closeButton);
    document.body.appendChild(testPlayer);
    
    // 自动播放测试
    setTimeout(() => {
      testAudio.play().catch(e => {
        console.log("自动播放被阻止，需要用户手动点击播放");
      });
    }, 500);
  };

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <button 
      onClick={isRecording ? stopRecording : startRecording}
      style={{
        padding: '8px 16px',
        background: isRecording ? '#ff4d4f' : '#1890ff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}
    >
      {isRecording ? (
        <>
          <span style={{
            display: 'inline-block',
            width: '10px',
            height: '10px',
            backgroundColor: 'white',
            borderRadius: '50%',
            animation: 'pulse 1s infinite'
          }}></span>
          停止录音
        </>
      ) : (
        '替换音频'
      )}
    </button>
  );
};

export default AudioRecorder;