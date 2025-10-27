import React from 'react';
import WordTable from './WordTable';
import AudioRecorder from './AudioRecorder';

const WordList = ({ words, showEnglish, showChinese }) => {
  const [selectedWords, setSelectedWords] = useState([]);

  const handleSelectWord = (id) => {
    setSelectedWords(prev => 
      prev.includes(id) 
        ? prev.filter(wordId => wordId !== id) 
        : [...prev, id]
    );
  };

  return (
    <table>
      <thead>
        <tr>
          <th>选择</th>
          {showEnglish && <th>英文单词</th>}
          {showChinese && <th>中文意思</th>}
          <th>例句</th>
          <th>类型</th>
          <th>音频</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        {words.map(word => (
          <tr key={word.id}>
            <td>
              <input 
                type="checkbox"
                checked={selectedWords.includes(word.id)}
                onChange={() => handleSelectWord(word.id)}
              />
            </td>
            {showEnglish && <td>{word.englishWord}</td>}
            {showChinese && <td>{word.chineseMeaning}</td>}
            <td>{word.exampleSentence}</td>
            <td>{word.type}</td>
            <td>
              {console.log("word.audiopath:",word.audioPath)}
              {word.audioPath && (
                <audio controls>
                  <source src={word.audioPath} type="audio/mpeg" />
                </audio>
              )}
            </td>
            <td>
              <AudioRecorder 
                wordId={word.id} 
                onRecordingComplete={(audioBlob) => 
                  updateAudio(word.id, audioBlob)
                } 
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
export default WordList;