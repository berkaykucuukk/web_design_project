package com.atelier.backend.service;

import com.atelier.backend.dto.OrderItemRequestDTO;
import com.atelier.backend.dto.OrderRequestDTO;
import com.atelier.backend.entity.*;
import com.atelier.backend.exception.ResourceNotFoundException;
import com.atelier.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, UserRepository userRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public Order createOrder(OrderRequestDTO request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found! ID: " + request.getUserId()));

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(request.getShippingAddress());

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequestDTO itemDto : request.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found! ID: " + itemDto.getProductId()));

            int quantity = itemDto.getQuantity() != null ? itemDto.getQuantity() : 0;
            if (quantity <= 0) {
                throw new IllegalArgumentException("Quantity must be at least 1.");
            }

            String savedSize;
            if ("BAG".equalsIgnoreCase(product.getCategory())) {
                int currentBagStock = product.getStock() != null ? product.getStock() : 0;
                if (currentBagStock < quantity) {
                    throw new IllegalArgumentException("Insufficient stock for " + product.getName());
                }
                product.setStock(currentBagStock - quantity);
                savedSize = "One Size";
            } else {
                if (itemDto.getSize() == null || itemDto.getSize().isBlank()) {
                    throw new IllegalArgumentException("Size must be selected (S, M, L, XL).");
                }
                savedSize = itemDto.getSize().trim().toUpperCase();
                deductSizeStock(product, savedSize, quantity);
                product.recalculateTotalStock();
            }

            productRepository.save(product);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(quantity);
            orderItem.setSize(savedSize);
            orderItem.setUnitPrice(product.getPrice());

            order.getItems().add(orderItem);
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(quantity)));
        }

        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    private void deductSizeStock(Product product, String size, int quantity) {
        int currentStock;
        switch (size) {
            case "S" -> {
                currentStock = product.getStockS() != null ? product.getStockS() : 0;
                if (currentStock < quantity) {
                    throw new IllegalArgumentException("Insufficient stock for " + product.getName() + " (Size S)");
                }
                product.setStockS(currentStock - quantity);
            }
            case "M" -> {
                currentStock = product.getStockM() != null ? product.getStockM() : 0;
                if (currentStock < quantity) {
                    throw new IllegalArgumentException("Insufficient stock for " + product.getName() + " (Size M)");
                }
                product.setStockM(currentStock - quantity);
            }
            case "L" -> {
                currentStock = product.getStockL() != null ? product.getStockL() : 0;
                if (currentStock < quantity) {
                    throw new IllegalArgumentException("Insufficient stock for " + product.getName() + " (Size L)");
                }
                product.setStockL(currentStock - quantity);
            }
            case "XL" -> {
                currentStock = product.getStockXL() != null ? product.getStockXL() : 0;
                if (currentStock < quantity) {
                    throw new IllegalArgumentException("Insufficient stock for " + product.getName() + " (Size XL)");
                }
                product.setStockXL(currentStock - quantity);
            }
            default -> throw new IllegalArgumentException("Invalid size: " + size + ". Allowed sizes: S, M, L, XL");
        }
    }

    public List<Order> getOrdersByUser(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc();
    }
}