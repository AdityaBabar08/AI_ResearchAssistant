package com.adityababar.app;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import tools.jackson.databind.ObjectMapper;

@Service
@ConditionalOnProperty(name = "ai.provider", havingValue = "opencode")
public class OpenCodeProvider implements AiProvider {

    @Value("${opencode.api.url}")
    private String apiUrl;
    @Value("${opencode.api.key}")
    private String apiKey;
    @Value("${opencode.model}")
    private String modelId;

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    public OpenCodeProvider(WebClient.Builder webClientBuilder, ObjectMapper objectMapper) {
        this.webClient = webClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    @Override
    public String processContent(ResearchRequest request) {
        String prompt = GeminiProvider.buildPrompt(request);
        Map<String, Object> requestBody = Map.of(
            "model", modelId,
            "messages", new Object[]{
                Map.of("role", "user", "content", prompt)
            }
        );

        String response = webClient.post()
                        .uri(apiUrl)
                        .header("Authorization", "Bearer " + apiKey)
                        .bodyValue(requestBody)
                        .retrieve()
                        .bodyToMono(String.class)
                        .block();

        return extractTextFromResponse(response);
    }

    private String extractTextFromResponse(String response) {
        try {
            ChatResponse chatResponse = objectMapper.readValue(response, ChatResponse.class);
            if (chatResponse.getChoices() != null && !chatResponse.getChoices().isEmpty()) {
                String content = chatResponse.getChoices().get(0).getMessage().getContent();
                if (content != null) {
                    return content;
                }
            }
            return "Error: Unexpected response structure from OpenCode API";
        } catch (Exception e) {
            return "Error parsing: " + e.getMessage();
        }
    }
}
