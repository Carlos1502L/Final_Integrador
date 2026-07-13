package com.example.scurity.service.impl;

import com.example.scurity.dto.CategoryRequest;
import com.example.scurity.dto.CategoryResponse;
import com.example.scurity.entity.Category;
import com.example.scurity.exception.DuplicateResourceException;
import com.example.scurity.exception.EntityNotFoundException;
import com.example.scurity.repository.CategoryRepository;
import com.example.scurity.service.CategoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CategoryServiceImpl implements CategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryServiceImpl.class);

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public List<CategoryResponse> findAll() {
        log.debug("Fetching all categories");
        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public CategoryResponse findById(Long id) {
        log.debug("Fetching category with id={}", id);
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category", id));
        return toResponse(category);
    }

    @Override
    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        log.info("Creating category with name='{}'", request.name());
        if (categoryRepository.existsByNameIgnoreCase(request.name())) {
            throw new DuplicateResourceException("Category", "name", request.name());
        }
        Category category = new Category(request.name(), request.description());
        Category saved = categoryRepository.save(category);
        log.info("Category created with id={}", saved.getId());
        return toResponse(saved);
    }

    @Override
    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        log.info("Updating category with id={}", id);
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category", id));

        boolean nameConflict = categoryRepository.existsByNameIgnoreCase(request.name())
                && !category.getName().equalsIgnoreCase(request.name());
        if (nameConflict) {
            throw new DuplicateResourceException("Category", "name", request.name());
        }

        category.setName(request.name());
        category.setDescription(request.description());
        Category saved = categoryRepository.save(category);
        log.info("Category updated with id={}", saved.getId());
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        log.info("Deleting category with id={}", id);
        if (!categoryRepository.existsById(id)) {
            throw new EntityNotFoundException("Category", id);
        }
        categoryRepository.deleteById(id);
        log.info("Category deleted with id={}", id);
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}
