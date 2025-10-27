package com.example.demo.contorll;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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
        
        try {
            // 生成唯一文件名
            String originalFilename = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String uniqueFileName = "audio_" + id + fileExtension;
            
            // 保存文件
            Path filePath = uploadPath.resolve(uniqueFileName);
            file.transferTo(filePath.toFile());
            
            // 更新数据库
            Dictionary word = dictionaryRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("单词不存在"));
            
            // 删除旧文件（如果有）
            if (word.getAudioPath() != null) {
                Path oldFilePath = uploadPath.resolve(word.getAudioPath());
                try {
                    Files.deleteIfExists(oldFilePath);
                } catch (IOException e) {
                    // 记录日志但不中断操作
                    System.err.println("无法删除旧文件: " + oldFilePath);
                }
            }
            
            word.setAudioPath(uniqueFileName);
            dictionaryRepo.save(word);
            
            // 返回文件访问URL
            String fileUrl = "/api/uploads/" + uniqueFileName;
            return ResponseEntity.ok(Collections.singletonMap("fileUrl", fileUrl));
            
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("文件保存失败");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("更新失败");
        }
    }
    //在同一个控制器中添加文件访问端点：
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
}