package com.atelier.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class ProductRequestDTO {

    @NotBlank(message = "Product name can't be null")
    private String name;

    @NotBlank(message = "Category must be JACKET or BAG")
    private String category = "JACKET";

    private String description;

    @NotNull(message = "Price can't be empty")
    @Positive(message = "Price should be bigger than 0")
    private BigDecimal price;

    @Min(value = 0, message = "Stock can't be negative")
    private Integer stock = 0;

    @Min(value = 0, message = "Stock S can't be negative")
    private Integer stockS = 0;

    @Min(value = 0, message = "Stock M can't be negative")
    private Integer stockM = 0;

    @Min(value = 0, message = "Stock L can't be negative")
    private Integer stockL = 0;

    @Min(value = 0, message = "Stock XL can't be negative")
    private Integer stockXL = 0;

    private String leatherType;
    private String color;
    private String imageUrl;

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