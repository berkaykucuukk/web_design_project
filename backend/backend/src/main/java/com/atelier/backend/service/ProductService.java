package com.atelier.backend.service;

import com.atelier.backend.dto.ProductRequestDTO;
import com.atelier.backend.entity.Product;
import com.atelier.backend.exception.ResourceNotFoundException;
import com.atelier.backend.repository.OrderItemRepository;
import com.atelier.backend.repository.ProductQuestionRepository;
import com.atelier.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductQuestionRepository productQuestionRepository;
    private final OrderItemRepository orderItemRepository;

    public ProductService(
            ProductRepository productRepository,
            ProductQuestionRepository productQuestionRepository,
            OrderItemRepository orderItemRepository
    ) {
        this.productRepository = productRepository;
        this.productQuestionRepository = productQuestionRepository;
        this.orderItemRepository = orderItemRepository;
    }

    public Product createProduct(ProductRequestDTO dto) {
        String category = (dto.getCategory() != null) ? dto.getCategory().trim().toUpperCase() : "JACKET";
        if (!category.equals("JACKET") && !category.equals("BAG")) {
            throw new IllegalArgumentException("Only JACKET and BAG categories are allowed.");
        }

        Product product = new Product();
        product.setName(dto.getName());
        product.setCategory(category);
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setLeatherType(dto.getLeatherType());
        product.setColor(dto.getColor());
        product.setImageUrl(dto.getImageUrl());

        if (category.equals("BAG")) {
            int bagStock = dto.getStock() != null ? dto.getStock() : 0;
            if (bagStock < 0) throw new IllegalArgumentException("Stock cannot be negative");
            product.setStock(bagStock);
            product.setStockS(0);
            product.setStockM(0);
            product.setStockL(0);
            product.setStockXL(0);
        } else {
            product.setStockS(dto.getStockS() != null ? dto.getStockS() : 0);
            product.setStockM(dto.getStockM() != null ? dto.getStockM() : 0);
            product.setStockL(dto.getStockL() != null ? dto.getStockL() : 0);
            product.setStockXL(dto.getStockXL() != null ? dto.getStockXL() : 0);
            product.recalculateTotalStock();
        }

        return productRepository.save(product);
    }

    public Product updateStock(Long id, Integer stock, Integer stockS, Integer stockM, Integer stockL, Integer stockXL) {
        Product product = getProductById(id);

        if ("BAG".equalsIgnoreCase(product.getCategory())) {
            if (stock == null || stock < 0) {
                throw new IllegalArgumentException("Stock must be 0 or greater for bags");
            }
            product.setStock(stock);
            product.setStockS(0);
            product.setStockM(0);
            product.setStockL(0);
            product.setStockXL(0);
            return productRepository.save(product);
        }

        if (stockS == null && stockM == null && stockL == null && stockXL == null) {
            throw new IllegalArgumentException("At least one size stock must be provided");
        }

        if (stockS != null) {
            if (stockS < 0) throw new IllegalArgumentException("Stock S cannot be negative");
            product.setStockS(stockS);
        }
        if (stockM != null) {
            if (stockM < 0) throw new IllegalArgumentException("Stock M cannot be negative");
            product.setStockM(stockM);
        }
        if (stockL != null) {
            if (stockL < 0) throw new IllegalArgumentException("Stock L cannot be negative");
            product.setStockL(stockL);
        }
        if (stockXL != null) {
            if (stockXL < 0) throw new IllegalArgumentException("Stock XL cannot be negative");
            product.setStockXL(stockXL);
        }

        product.recalculateTotalStock();
        return productRepository.save(product);
    }

    public Product updateProductImage(Long id, String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            throw new IllegalArgumentException("Image URL cannot be empty.");
        }
        Product product = getProductById(id);
        product.setImageUrl(imageUrl.trim());
        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found! ID: " + id);
        }
        productQuestionRepository.deleteByProductId(id);
        orderItemRepository.detachProductFromOrderItems(id);
        productRepository.deleteById(id);
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found! ID: " + id));
    }
}