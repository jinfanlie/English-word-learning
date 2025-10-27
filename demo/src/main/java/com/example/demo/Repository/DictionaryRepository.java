package com.example.demo.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.entity.Dictionary;
/* 
public interface DictionaryRepository extends JpaRepository<Dictionary, Long> {
    // 添加按英文单词查找的方法
    Dictionary findByEnglishWord(String englishWord);


String sql = "SELECT * FROM tb_dictionary ORDER BY RAND() LIMIT ?1";
@Query(value = sql, nativeQuery = true)

List<Dictionary> findRandomWords(int count);

}
*/
public interface DictionaryRepository extends JpaRepository<Dictionary, Long> {
    String sql = "SELECT * FROM dictionary WHERE type = :type ORDER BY RAND() LIMIT :count";
    @Query(value = sql, nativeQuery = true)
    List<Dictionary> findRandomByType(@Param("type") String type, @Param("count") int count);

// 添加模糊查询方法
@Query("SELECT d FROM Dictionary d " +
       "WHERE LOWER(d.englishWord) LIKE LOWER(CONCAT('%', :term, '%')) " +
       "OR LOWER(d.chineseMeaning) LIKE LOWER(CONCAT('%', :term, '%'))")
List<Dictionary> findByEnglishOrChinese(@Param("term") String term);

List<Dictionary> findByEnglishWordContainingIgnoreCase(String term);
List<Dictionary> findByChineseMeaningContainingIgnoreCase(String term);

}

