package com.example.scurity.mapper;

import com.example.scurity.dto.CategoryResponse;
import com.example.scurity.dto.ProductRequest;
import com.example.scurity.dto.ProductResponse;
import com.example.scurity.entity.Category;
import com.example.scurity.entity.Product;
import com.example.scurity.repository.CategoryRepository;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ProductMapper {

    private final CategoryRepository categoryRepository;

    public ProductMapper(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public Product toEntity(ProductRequest request) {
        Product product = new Product(
                request.name(),
                request.description(),
                request.price(),
                request.stock()
        );
        product.setImage(request.image());
        product.setPurchasePrice(request.purchasePrice());
        product.setCategories(resolveCategories(request.categoryIds()));
        return product;
    }

    public ProductResponse toResponse(Product product) {
        List<CategoryResponse> categoryResponses = product.getCategories() != null
                ? product.getCategories().stream()
                    .map(c -> new CategoryResponse(c.getId(), c.getName(), c.getDescription(), c.getCreatedAt(), c.getUpdatedAt()))
                    .toList()
                : Collections.emptyList();
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getPurchasePrice(),
                product.getStock(),
                product.getImage(),
                categoryResponses,
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }

    public void updateEntity(Product product, ProductRequest request) {
        product.setName(request.name());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setImage(request.image());
        product.setPurchasePrice(request.purchasePrice());
        product.setCategories(resolveCategories(request.categoryIds()));
    }

    private Set<Category> resolveCategories(List<Long> categoryIds) {
        if (categoryIds == null || categoryIds.isEmpty()) {
            return new HashSet<>();
        }
        return new HashSet<>(categoryRepository.findAllById(categoryIds));
    }
}
