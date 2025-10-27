package com.example.demo.entity;

import java.nio.file.Path;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

 // Dictionary.java
@Entity
public class Dictionary {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
   
    private Long id;
    private String englishWord;
    private String chineseMeaning;
    private String exampleSentence;
    private String type;
    private String audioPath;
    private String audioPath2;

    // Getters and Setters
    // 添加正确的getter/setter
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    public String getEnglishWord() {
        return englishWord;
    }
    
    public void setEnglishWord(String englishWord) {
        this.englishWord = englishWord;
    }
    public String getChineseMeaning() {
        return chineseMeaning;
    }
    
    public void setChineseMeaning(String chineseMeaning) {
        this.chineseMeaning = chineseMeaning;
    }
    public String getExampleSentence() {
        return exampleSentence;
    }
    
    public void setExampleSentence(String exampleSentence) {
        this.exampleSentence = exampleSentence;
    }
    public String getType() {
        return type;
    }
    
    public void setType(String type) {
        this.type = type;
    }
    public String getAudioPath() {
        return audioPath;
    }
    
    public void setAudioPath(String uniqueFileName) {
        this.audioPath = uniqueFileName;
    }
    public Dictionary() {}
    
    public Dictionary(Long id) {
        this.id = id;
    }
    public String getAudioPath2() {
        return audioPath2;
    }
    public void setAudioPath2(String audioPath2) {
        this.audioPath2 = audioPath2;
    }

}



/*
@Entity
@Table(name = "tb_dictionary")
public class Dictionary {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
     // 确保字段名与方法名匹配
    @Column(name = "english_word") // 如果数据库列名是 english_word   
    private String englishWord;
    private String chineseMeaning;
    private String exampleSentence;
    private String audioPath; // 修正字段名（原pronunciationPath）
    
    // 添加正确的getter/setter
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    public String getEnglishWord() {
        return englishWord;
    }
    
    public void setEnglishWord(String englishWord) {
        this.englishWord = englishWord;
    }
    public String getChineseMeaning() {
        return chineseMeaning;
    }
    
    public void setChineseMeaning(String chineseMeaning) {
        this.chineseMeaning = chineseMeaning;
    }
    public String getExampleSentence() {
        return exampleSentence;
    }
    
    public void setExampleSentence(String exampleSentence) {
        this.exampleSentence = exampleSentence;
    }
    public String getAudioPath() {
        return audioPath;
    }
    
    public void setAudioPath(String audioPath) {
        this.audioPath = audioPath;
    }
}
     */