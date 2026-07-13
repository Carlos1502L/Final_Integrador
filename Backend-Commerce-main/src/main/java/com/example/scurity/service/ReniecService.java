package com.example.scurity.service;

import com.example.scurity.dto.ReniecResponse;
import com.example.scurity.exception.ExternalApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

@Service
public class ReniecService {

    private static final Logger log = LoggerFactory.getLogger(ReniecService.class);

    private final RestTemplate restTemplate;

    @Value("${reniec.api.url}")
    private String apiUrl;

    @Value("${reniec.api.token}")
    private String apiToken;

    public ReniecService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public ReniecResponse consultarDni(String dni) {
        log.info("Consultando RENIEC DNI={} en URL={}", dni, apiUrl);

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + apiToken);
            headers.set("Accept", "application/json");

            HttpEntity<String> entity = new HttpEntity<>(headers);
            String url = apiUrl + "?numero=" + dni;

            ResponseEntity<ReniecResponse> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, ReniecResponse.class);

            ReniecResponse body = response.getBody();
            if (body != null && body.getFullName() != null && !body.getFullName().isBlank()) {
                log.info("RENIEC success for DNI={}: {}", dni, body.getFullName());
                return body;
            }

        } catch (Exception e) {
            log.warn("No se pudo consultar RENIEC para DNI={}, usando fallback: {}", dni, e.getMessage());
        }

        ReniecResponse fallback = new ReniecResponse();
        fallback.setFirstName("PENDIENTE");
        fallback.setFirstLastName("PENDIENTE");
        fallback.setSecondLastName("PENDIENTE");
        fallback.setFullName("PENDIENTE - " + dni);
        fallback.setDocumentNumber(dni);
        return fallback;
    }
}
