package com.example.demo.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.entity.Dictionary;
import com.example.demo.entity.VocabularyBook;

public interface VocabularyBookRepository extends JpaRepository<VocabularyBook, Long> {
        // 添加删除方法
    @Modifying
    @Query("DELETE FROM VocabularyBook vb WHERE vb.word.id IN :wordIds")
    void deleteByWordIdIn(@Param("wordIds") List<Long> wordIds);
    
    
    String sql = "SELECT d.* FROM vocabulary_book vb JOIN dictionary d ON vb.word_id = d.id WHERE d.type = :type ORDER BY RAND() LIMIT :count";
    @Query(value = sql, nativeQuery = true)
    List<Dictionary> findRandomFromBook(@Param("type") String type, @Param("count") int count);
}

/* 
public interface VocabularyRepository extends JpaRepository<Vocabulary, Long> {
    
    // 修正删除方法
    void deleteByDictionaryIdIn(List<Long> dictionaryIds);
    
    // 或者使用JPQL查询
    @Modifying
    @Query("DELETE FROM Vocabulary v WHERE v.dictionary.id IN :ids")
    void deleteByDictionaryIds(@Param("ids") List<Long> ids);
}
    */