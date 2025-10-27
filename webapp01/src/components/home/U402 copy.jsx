//import { orderApi } from '../misc/OrderApi'
import React, { useState, useRef } from 'react';
import { useAudioRecorder } from 'react-audio-voice-recorder';

export default function U402() {

  // 定义变量X1（示例中使用时间戳作为文件名变量）
  const [x1, setX1] = useState(new Date().getTime());
  const recorderControls = useAudioRecorder();
  const audioRef = useRef(null);

  // 开始录音
  const startRecording = () => {
    recorderControls.startRecording();
    console.log("录音开始");
  };

  // 停止录音并保存
  const stopRecording = () => {
    recorderControls.stopRecording();
    console.log("录音停止");
  };

  // 录音完成后保存文件
  const saveAudioFile = (blob) => {
    // 创建aodio文件夹（如果不存在）
    const fs = window.require('fs');
    const path = window.require('path');
    
    const audioDir = path.join(process.cwd(), 'aodio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir);
    }
    
    // 生成文件名：X1.mp3
    const fileName = `${x1}.mp3`;
    const filePath = path.join(audioDir, fileName);
    
    // 将Blob保存为文件
    const reader = new FileReader();
    reader.onload = () => {
      const buffer = Buffer.from(reader.result);
      fs.writeFile(filePath, buffer, (err) => {
        if (err) {
          console.error('保存文件失败:', err);
        } else {
          console.log(`文件已保存: ${filePath}`);
        }
      });
    };
    reader.readAsArrayBuffer(blob);
  };

  // 监听录音完成事件
  React.useEffect(() => {
    if (recorderControls.recordingBlob) {
      saveAudioFile(recorderControls.recordingBlob);
    }
  }, [recorderControls.recordingBlob]);

  return (
    <div style={{ padding: '20px' }}>
      <h1>录音应用</h1>
      <p>当前文件名: {x1}.mp3</p>
      
      <div style={{ margin: '20px 0' }}>
        <button 
          onClick={startRecording}
          disabled={recorderControls.isRecording}
          style={{
            padding: '10px 20px',
            marginRight: '10px',
            backgroundColor: recorderControls.isRecording ? '#cccccc' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          开始录音 (按钮A)
        </button>
        
        <button 
          onClick={stopRecording}
          disabled={!recorderControls.isRecording}
          style={{
            padding: '10px 20px',
            backgroundColor: !recorderControls.isRecording ? '#cccccc' : '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          停止录音 (按钮B)
        </button>
      </div>
      
      <div>
        {recorderControls.isRecording && (
          <p style={{ color: 'red' }}>录音中...</p>
        )}
      </div>
      
      {/* 播放录音 */}
      {recorderControls.recordingBlob && (
        <div style={{ marginTop: '20px' }}>
          <h3>录音预览:</h3>
          <audio
            ref={audioRef}
            src={URL.createObjectURL(recorderControls.recordingBlob)}
            controls
          />
        </div>
      )}
    </div>
  );

  }

