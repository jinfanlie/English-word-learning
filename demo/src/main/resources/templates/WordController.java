package com.example.demo.contorll;


import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.Repository.DictionaryRepository;
import com.example.demo.Repository.VocabularyRepository;
import com.example.demo.entity.Dictionary;
import com.example.demo.entity.Vocabulary;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/words")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class WordController {
        // 添加日志记录器
    private static final Logger logger = LoggerFactory.getLogger(WordController.class);
    private final DictionaryRepository dictionaryRepository;
    private final VocabularyRepository vocabularyRepository;

    // 推荐使用构造器注入
    @Autowired
    public WordController(
        DictionaryRepository dictionaryRepository, 
        VocabularyRepository vocabularyRepository
    ) {
        this.dictionaryRepository = dictionaryRepository;
        this.vocabularyRepository = vocabularyRepository;
    }

    // 随机获取单词
    @GetMapping("/random")
    public List<Dictionary> getRandomWords(@RequestParam int count) {
        return dictionaryRepository.findRandomWords(count);
    }

    // 添加到生词本
    @PostMapping("/vocabulary")
    public ResponseEntity<?> addToVocabulary(@RequestBody List<Long> wordIds) {
        for (Long id : wordIds) {
            Dictionary dictionary = dictionaryRepository.findById(id).orElse(null);
            if (dictionary != null) {
                Vocabulary item = new Vocabulary();
                item.setDictionary(dictionary);
                vocabularyRepository.save(item);
            }
        }
        return ResponseEntity.ok().build();
    }

    // 上传录音
    @PostMapping("/audio")
    public ResponseEntity<String> uploadAudio(
            @RequestParam("file") MultipartFile file,
            @RequestParam("wordId") Long wordId) {
        
        Dictionary word = dictionaryRepository.findById(wordId)
            .orElseThrow(() -> new RuntimeException("Word not found"));
        
        String fileName = word.getId() + ".mp3";
        String uploadDir = "/audio/";
        
        try {
            Path path = Paths.get(uploadDir + fileName);
            Files.write(path, file.getBytes());
            Files.createDirectories(path.getParent());
            Files.copy(file.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);
            
            word.setAudioPath("/audio/" + fileName);
            dictionaryRepository.save(word);
            
            return ResponseEntity.ok("/audio/" + fileName);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Upload failed: " + e.getMessage());
        }
    }

    
}