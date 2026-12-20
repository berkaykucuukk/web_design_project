package com.atelier.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "varchar(20) default 'JACKET'")
    private String category = "JACKET"; // JACKET veya BAG

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stock = 0;

    @Column(columnDefinition = "integer default 0")
    private Integer stockS = 0;

    @Column(columnDefinition = "integer default 0")
    private Integer stockM = 0;

    @Column(columnDefinition = "integer default 0")
    private Integer stockL = 0;

    @Column(columnDefinition = "integer default 0")
    private Integer stockXL = 0;

    private String leatherType;
    private String color;
    private String imageUrl;

    public Product() {
    }

    public void recalculateTotalStock() {
        if ("BAG".equalsIgnoreCase(this.category)) {
            this.stock = (this.stock != null) ? this.stock : 0;
            return;
        }
        int s = (stockS != null) ? stockS : 0;
        int m = (stockM != null) ? stockM : 0;
        int l = (stockL != null) ? stockL : 0;
        int xl = (stockXL != null) ? stockXL : 0;
        this.stock = s + m + l + xl;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public Integer getStockS() {
        return stockS;
    }

    public void setStockS(Integer stockS) {
        this.stockS = stockS;
    }

    public Integer getStockM() {
        return stockM;
    }

    public void setStockM(Integer stockM) {
        this.stockM = stockM;
    }

    public Integer getStockL() {
        return stockL;
    }

    public void setStockL(Integer stockL) {
        this.stockL = stockL;
    }

    public Integer getStockXL() {
        return stockXL;
    }

    public void setStockXL(Integer stockXL) {
        this.stockXL = stockXL;
    }

    public String getLeatherType() {
        return leatherType;
    }

    public void setLeatherType(String leatherType) {
        this.leatherType = leatherType;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}