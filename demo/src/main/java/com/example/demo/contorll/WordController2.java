package com.example.demo.contorll;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.repository.query.Param;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.Repository.DictionaryRepository;
import com.example.demo.Repository.VocabularyBookRepository;
import com.example.demo.entity.Dictionary;
import com.example.demo.entity.VocabularyBook;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class WordController2 {
   
    @Autowired
    private DictionaryRepository dictionaryRepo;
    
    @Autowired
    private VocabularyBookRepository vocabRepo;

    // 随机单词
    @GetMapping("/random-words")
    public ResponseEntity<?> getRandomWords(
            @RequestParam String type, 
            @RequestParam int count) {
        try {
            List<Dictionary> words = dictionaryRepo.findRandomByType(type, count);
            return ResponseEntity.ok(words);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Collections.singletonMap("error", "获取单词失败: " + e.getMessage()));
        }
    }

    // 生词本单词
    @GetMapping("/vocab-words")
    public ResponseEntity<?> getVocabWords(
            @RequestParam String type, 
            @RequestParam int count) {
        try {
            List<Dictionary> words = vocabRepo.findRandomFromBook(type, count);
            return ResponseEntity.ok(words);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Collections.singletonMap("error", "获取生词本单词失败: " + e.getMessage()));
        }
    }

    // 更新音频
        // 从配置文件中获取上传目录
    @Value("${file.upload-dir}")
    private String uploadDir;
    @PostMapping("/update-audio/{id}")
    public ResponseEntity<?> updateAudio(
            @PathVariable Long id,
            @PathVariable String aodioqufen,
            @RequestParam("file") MultipartFile file) {
        
        // 确保上传目录存在
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            try {
                Files.createDirectories(uploadPath);
            } catch (IOException e) {
                return ResponseEntity.status(500).body("无法创建上传目录");
            }
        }
        
        // 1. 先检查单词是否存在
        Dictionary word = dictionaryRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("单词不存在"));
        
        String oldAudioPath = word.getAudioPath(); // 保存旧文件路径
        
        try {
            // 生成文件名
            String uniqueFileName = id + aodioqufen + ".webm";
            Path filePath = uploadPath.resolve(uniqueFileName);
            
            // 临时保存新文件（先不覆盖旧文件）
            Path tempFilePath = uploadPath.resolve(uniqueFileName + ".tmp");
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, tempFilePath, StandardCopyOption.REPLACE_EXISTING);
            }
            
            // 验证文件大小
            long fileSize = Files.size(tempFilePath);
            if (fileSize == 0) {
                Files.deleteIfExists(tempFilePath);
                return ResponseEntity.badRequest().body("音频文件为空");
            }
            
            // 2. 更新数据库（先不删除旧文件）
            if (aodioqufen.equals("ziji")) {
                word.setAudioPath2(uniqueFileName);
            } else {
                word.setAudioPath2(uniqueFileName);
            }
            
            dictionaryRepo.save(word);
            
            // 3. 如果数据库更新成功，再处理文件
            try {
                // 重命名临时文件为正式文件
                Files.move(tempFilePath, filePath, StandardCopyOption.REPLACE_EXISTING);
                
                // 删除旧文件（如果有且不是同一个文件）
                if (oldAudioPath != null && !oldAudioPath.equals(uniqueFileName)) {
                    Path oldFilePath = uploadPath.resolve(oldAudioPath);
                    Files.deleteIfExists(oldFilePath);
                }
                
                // 返回成功响应
                String fileUrl = "/api/uploads/" + uniqueFileName;
                return ResponseEntity.ok(Collections.singletonMap("fileUrl", fileUrl));
                
            } catch (IOException e) {
                // 文件操作失败，回滚数据库
                word.setAudioPath(oldAudioPath);
                dictionaryRepo.save(word);
                throw e;
            }
            
        } catch (Exception e) {
            // 清理可能残留的临时文件
            try {
                Files.deleteIfExists(uploadPath.resolve(id + "ziji.webm.tmp"));
            } catch (IOException ex) {
                System.err.println("无法清理临时文件: " + ex.getMessage());
            }
            return ResponseEntity.status(500).body("更新失败: " + e.getMessage());
        }
    }
    
    // //在同一个控制器中添加文件访问端点：
    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Path filePath = Paths.get(uploadDir).resolve(filename).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists() || resource.isReadable()) {
                String contentType = Files.probeContentType(filePath);
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }
                
                 return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "no-cache, no-store, must-revalidate")
                .header(HttpHeaders.PRAGMA, "no-cache")
                .header(HttpHeaders.EXPIRES, "0")
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                        "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // 管理生词本
    @PostMapping("/manage-vocab")
    public ResponseEntity<?> manageVocabBook(
            @RequestParam("action") String action,
            @RequestParam("wordIds") List<Long> wordIds) {
        try {
            if ("add".equals(action)) {
                // 添加到生词本逻辑
                for (Long wordId : wordIds) {
                    VocabularyBook entry = new VocabularyBook();
                    entry.setWord(new Dictionary(wordId)); // 假设 Dictionary 有只接受 ID 的构造函数
                    vocabRepo.save(entry);
                }
                return ResponseEntity.ok("成功添加到生词本");
            } else if ("remove".equals(action)) {
                // 从生词本删除逻辑
                vocabRepo.deleteByWordIdIn(wordIds);
                return ResponseEntity.ok("成功从生词本删除");
            } else {
                return ResponseEntity.badRequest().body("无效的操作类型: " + action);
            }
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("操作失败: " + e.getMessage());
        }
    }
    //单词库 添加单词。
    @PostMapping("/words")
    public ResponseEntity<?> addWords(@RequestBody Map<String, List<Dictionary>> requestBody) {
        try {
            // 从请求体中获取单词列表
            List<Dictionary> words = requestBody.get("words");
            
            System.out.println("words:" + words);
            
            if (words == null || words.isEmpty()) {
                return ResponseEntity.badRequest().body("单词列表不能为空");
            }
            
            // 过滤无效单词（保持不变）
            List<Dictionary> validWords = words.stream()
                .filter(word -> 
                    word.getEnglishWord() != null && !word.getEnglishWord().isEmpty() &&
                    word.getChineseMeaning() != null && !word.getChineseMeaning().isEmpty()
                )
                .collect(Collectors.toList());

            System.out.println("validWords:" + validWords);
            
            if (validWords.isEmpty()) {
                return ResponseEntity.badRequest().body("未提供有效单词");
            }
            
            // 保存到数据库
            List<Dictionary> savedWords = dictionaryRepo.saveAll(validWords);
            
            // 返回保存的单词（包含生成的ID）
            return ResponseEntity.ok(savedWords);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("添加单词失败: " + e.getMessage());
        }
        
    }
    // 模糊搜索单词
    @GetMapping("/search-words")
    public ResponseEntity<?> searchWords(
            @RequestParam String term,
            @RequestParam(defaultValue = "both") String type) {
        try {
            List<Dictionary> results;
            
            switch (type) {
                case "english":
                    results = dictionaryRepo.findByEnglishWordContainingIgnoreCase(term);
                    break;
                case "chinese":
                    results = dictionaryRepo.findByChineseMeaningContainingIgnoreCase(term);
                    break;
                default: // both
                    results = dictionaryRepo.findByEnglishOrChinese(term);
            }
            
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("搜索失败: " + e.getMessage());
        }
    }

    // 更新多个单词
    @PutMapping("/update-words")
    public ResponseEntity<?> updateWords(@RequestBody List<Dictionary> wordUpdates) {
        try {
            // 验证输入
            if (wordUpdates == null || wordUpdates.isEmpty()) {
                return ResponseEntity.badRequest().body("更新列表不能为空");
            }
            
            // 获取所有ID
            List<Long> ids = wordUpdates.stream()
                    .map(Dictionary::getId)
                    .collect(Collectors.toList());
            
            // 从数据库获取现有单词
            List<Dictionary> existingWords = dictionaryRepo.findAllById(ids);
            Map<Long, Dictionary> existingMap = existingWords.stream()
                    .collect(Collectors.toMap(Dictionary::getId, Function.identity()));
            
            // 应用更新
            List<Dictionary> updatedWords = new ArrayList<>();
            for (Dictionary update : wordUpdates) {
                Dictionary existing = existingMap.get(update.getId());
                if (existing == null) {
                    continue; // 跳过不存在的单词
                }
                
                // 更新字段
                if (update.getEnglishWord() != null) {
                    existing.setEnglishWord(update.getEnglishWord());
                }
                if (update.getChineseMeaning() != null) {
                    existing.setChineseMeaning(update.getChineseMeaning());
                }
                if (update.getExampleSentence() != null) {
                    existing.setExampleSentence(update.getExampleSentence());
                }
                if (update.getType() != null) {
                    existing.setType(update.getType());
                }
                
                updatedWords.add(existing);
            }
            
            // 保存更新
            List<Dictionary> savedWords = dictionaryRepo.saveAll(updatedWords);
            return ResponseEntity.ok(savedWords);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("更新失败: " + e.getMessage());
        }
    }

    // 删除多个单词
    @DeleteMapping("/delete-words")
    public ResponseEntity<?> deleteWords(@RequestBody Map<String, List<Long>> request) {
        try {
            List<Long> wordIds = request.get("wordIds");
            if (wordIds == null || wordIds.isEmpty()) {
                return ResponseEntity.badRequest().body("单词ID列表不能为空");
            }
            
            // 检查所有单词是否存在
            List<Dictionary> words = dictionaryRepo.findAllById(wordIds);
            if (words.size() != wordIds.size()) {
                return ResponseEntity.badRequest().body("部分单词不存在");
            }
            
            // 删除单词
            dictionaryRepo.deleteAllById(wordIds);
            
            // 返回成功删除的ID
            return ResponseEntity.ok(Collections.singletonMap("deletedIds", wordIds));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("删除失败: " + e.getMessage());
        }
    }
}