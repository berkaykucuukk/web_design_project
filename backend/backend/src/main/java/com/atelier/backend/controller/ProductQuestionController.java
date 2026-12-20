package com.atelier.backend.controller;

import com.atelier.backend.dto.QuestionRequestDTO;
import com.atelier.backend.entity.ProductQuestion;
import com.atelier.backend.service.ProductQuestionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/questions")

public class ProductQuestionController {

    private final ProductQuestionService questionService;

    public ProductQuestionController(ProductQuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping
    public ProductQuestion askQuestion(@Valid @RequestBody QuestionRequestDTO request) {
        return questionService.askQuestion(request);
    }

    @GetMapping("/product/{productId}")
    public List<ProductQuestion> getQuestionsByProduct(@PathVariable Long productId) {
        return questionService.getQuestionsByProduct(productId);
    }

    @GetMapping("/unanswered")
    public List<ProductQuestion> getUnansweredQuestions() {
        return questionService.getUnansweredQuestions();
    }

    @PutMapping("/{id}/answer")
    public ProductQuestion answerQuestion(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return questionService.answerQuestion(id, body.get("answerText"));
    }
}