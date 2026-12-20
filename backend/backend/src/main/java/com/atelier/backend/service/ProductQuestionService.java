package com.atelier.backend.service;

import com.atelier.backend.dto.QuestionRequestDTO;
import com.atelier.backend.entity.*;
import com.atelier.backend.exception.ResourceNotFoundException;
import com.atelier.backend.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ProductQuestionService {

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ProductQuestionService(ProductQuestionRepository questionRepository,
                                  ProductRepository productRepository,
                                  UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public ProductQuestion askQuestion(QuestionRequestDTO request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı! ID: " + request.getProductId()));
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı! ID: " + request.getUserId()));

        ProductQuestion question = new ProductQuestion();
        question.setProduct(product);
        question.setUser(user);
        question.setQuestionText(request.getQuestionText());

        return questionRepository.save(question);
    }

    public List<ProductQuestion> getQuestionsByProduct(Long productId) {
        return questionRepository.findByProductIdOrderByAskedAtDesc(productId);
    }

    public List<ProductQuestion> getUnansweredQuestions() {
        return questionRepository.findByAnswerTextIsNullOrderByAskedAtAsc();
    }

    public ProductQuestion answerQuestion(Long questionId, String answerText) {
        ProductQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Soru bulunamadı! ID: " + questionId));

        question.setAnswerText(answerText);
        question.setAnsweredAt(LocalDateTime.now());
        return questionRepository.save(question);
    }
}