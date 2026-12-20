package com.atelier.backend.repository;

import com.atelier.backend.entity.ProductQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {
    List<ProductQuestion> findByProductIdOrderByAskedAtDesc(Long productId);
    List<ProductQuestion> findByAnswerTextIsNullOrderByAskedAtAsc(); // Admin'in cevaplamadığı sorular
    void deleteByProductId(Long productId);
}