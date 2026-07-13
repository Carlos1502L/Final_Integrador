package com.example.scurity.repository;

import com.example.scurity.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findByUserId(UUID userId);
    boolean existsByOrderNumber(String orderNumber);
}
