package com.example.scurity.service.impl;

import com.example.scurity.dto.*;
import com.example.scurity.entity.*;
import com.example.scurity.exception.EntityNotFoundException;
import com.example.scurity.exception.InvalidTransitionException;
import com.example.scurity.repository.OrderRepository;
import com.example.scurity.repository.ProductRepository;
import com.example.scurity.repository.ShippingRepository;
import com.example.scurity.repository.UserRepository;
import com.example.scurity.service.OrderService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class OrderServiceImpl implements OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderServiceImpl.class);
    private static final String CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ShippingRepository shippingRepository;

    public OrderServiceImpl(OrderRepository orderRepository, UserRepository userRepository,
                            ProductRepository productRepository, ShippingRepository shippingRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.shippingRepository = shippingRepository;
    }

    @Override
    public List<OrderResponse> findAll() {
        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public OrderResponse create(OrderRequest request, String createdByEmail) {
        log.info("Creating order for user {}", createdByEmail);

        User user = userRepository.findByEmail(createdByEmail)
                .orElseThrow(() -> new EntityNotFoundException("User", createdByEmail));

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setStatus(OrderStatus.ORDEN_RECIBIDA);
        order.setNotes(request.getNotes());

        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new EntityNotFoundException("Product", itemReq.getProductId()));

            if (product.getStock() < itemReq.getQuantity()) {
                throw new IllegalArgumentException("Stock insuficiente para el producto: " + product.getName());
            }

            product.setStock(product.getStock() - itemReq.getQuantity());
            productRepository.save(product);

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(itemReq.getQuantity());
            item.setUnitPrice(product.getPrice());
            item.setPurchasePrice(product.getPurchasePrice());
            item.setSubtotal(product.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));

            total = total.add(item.getSubtotal());
            order.getItems().add(item);
        }
        order.setTotal(total);

        Order saved = orderRepository.save(order);

        Shipping shipping = new Shipping();
        shipping.setOrder(saved);
        shipping.setAddress(request.getShippingAddress());
        shipping.setRecipientName(request.getRecipientName());
        shipping.setStatus(OrderStatus.ORDEN_RECIBIDA);
        shipping.setUpdatedBy(createdByEmail);
        shippingRepository.save(shipping);

        log.info("Order created with number={}", saved.getOrderNumber());
        return toResponse(saved);
    }

    @Override
    public OrderResponse findByOrderNumber(String orderNumber, String userEmail) {
        log.debug("Finding order by number={} for user={}", orderNumber, userEmail);

        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new EntityNotFoundException("Order", orderNumber));

        User requestingUser = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new EntityNotFoundException("User", userEmail));

        if (requestingUser.getRole() == Role.CLIENTE && !order.getUser().getId().equals(requestingUser.getId())) {
            throw new EntityNotFoundException("Order", orderNumber);
        }

        return toResponse(order);
    }

    @Override
    public List<OrderResponse> findByUserDni(String dni, String userEmail) {
        log.debug("Finding orders by user DNI={} for user={}", dni, userEmail);

        User requestingUser = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new EntityNotFoundException("User", userEmail));

        User targetUser = userRepository.findByDni(dni)
                .orElseThrow(() -> new EntityNotFoundException("User", dni));

        if (requestingUser.getRole() == Role.CLIENTE && !requestingUser.getId().equals(targetUser.getId())) {
            throw new EntityNotFoundException("Order", dni);
        }

        return orderRepository.findByUserId(targetUser.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public OrderResponse updateStatus(Long orderId, String newStatusStr, String updatedByEmail) {
        log.info("Updating status of order {} to {}", orderId, newStatusStr);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order", orderId));

        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.valueOf(newStatusStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Estado no válido: " + newStatusStr);
        }

        if (!order.getStatus().canTransitionTo(newStatus)) {
            throw new InvalidTransitionException(order.getStatus().rejectionReason());
        }

        order.setStatus(newStatus);
        Order saved = orderRepository.save(order);

        if (newStatus == OrderStatus.CANCELADO) {
            for (OrderItem item : order.getItems()) {
                Product product = item.getProduct();
                product.setStock(product.getStock() + item.getQuantity());
                productRepository.save(product);
            }
            log.info("Stock restored for cancelled order {}", order.getOrderNumber());
        }

        Shipping shipping = shippingRepository.findByOrderId(orderId).orElse(null);
        if (shipping != null) {
            shipping.setStatus(newStatus);
            shipping.setUpdatedBy(updatedByEmail);
            shippingRepository.save(shipping);
        }

        return toResponse(saved);
    }

    private String generateOrderNumber() {
        String number;
        do {
            StringBuilder sb = new StringBuilder(10);
            for (int i = 0; i < 10; i++) {
                sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
            }
            number = sb.toString();
        } while (orderRepository.existsByOrderNumber(number));
        return number;
    }

    private OrderResponse toResponse(Order order) {
        OrderResponse resp = new OrderResponse();
        resp.setId(order.getId());
        resp.setOrderNumber(order.getOrderNumber());
        resp.setUserEmail(order.getUser().getEmail());
        resp.setUserDni(order.getUser().getDni());
        resp.setUserName(order.getUser().getName());
        resp.setTotal(order.getTotal());
        resp.setStatus(order.getStatus().name());
        resp.setNotes(order.getNotes());
        resp.setCreatedAt(order.getCreatedAt());
        resp.setUpdatedAt(order.getUpdatedAt());

        List<OrderItemResponse> itemResponses = order.getItems().stream().map(item -> {
            OrderItemResponse itemResp = new OrderItemResponse();
            itemResp.setId(item.getId());
            itemResp.setProductId(item.getProduct().getId());
            itemResp.setProductName(item.getProduct().getName());
            itemResp.setQuantity(item.getQuantity());
            itemResp.setUnitPrice(item.getUnitPrice());
            itemResp.setPurchasePrice(item.getPurchasePrice());
            itemResp.setSubtotal(item.getSubtotal());
            return itemResp;
        }).toList();
        resp.setItems(itemResponses);

        Shipping shipping = shippingRepository.findByOrderId(order.getId()).orElse(null);
        if (shipping != null) {
            ShippingResponse shipResp = new ShippingResponse();
            shipResp.setId(shipping.getId());
            shipResp.setOrderId(shipping.getOrder().getId());
            shipResp.setAddress(shipping.getAddress());
            shipResp.setRecipientName(shipping.getRecipientName());
            shipResp.setStatus(shipping.getStatus().name());
            shipResp.setUpdatedBy(shipping.getUpdatedBy());
            shipResp.setCreatedAt(shipping.getCreatedAt());
            shipResp.setUpdatedAt(shipping.getUpdatedAt());
            resp.setShipping(shipResp);
        }

        return resp;
    }
}
