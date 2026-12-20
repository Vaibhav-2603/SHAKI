package com.shaki.kyc.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * Calls Emergent LLM (Universal Key) gpt-4o vision endpoint for a face-similarity comparison.
 * Uses the OpenAI-compatible chat.completions endpoint.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EmergentVisionClient {

    private static final String ENDPOINT = "https://integrations.emergentagent.com/v1/chat/completions";

    @Value("${shaki.emergent.llm-key:}") private String apiKey;
    @Value("${shaki.emergent.vision-model:gpt-4o}") private String model;

    private final OkHttpClient http = new OkHttpClient.Builder()
            .connectTimeout(20, TimeUnit.SECONDS).readTimeout(60, TimeUnit.SECONDS).build();
    private final ObjectMapper json = new ObjectMapper();

    public record FaceMatchResult(boolean passed, double score, String explanation) {}

    public FaceMatchResult compare(byte[] selfieImage, byte[] idImage) {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("EMERGENT_LLM_KEY missing — returning permissive default");
            return new FaceMatchResult(true, 0.80, "LLM disabled — auto-approved for demo");
        }
        String selfieB64 = "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(selfieImage);
        String idB64 = "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(idImage);

        String prompt = "You are a face-match verification model. Compare the two images and decide " +
                "if they show the same person. Respond ONLY with a compact JSON object: " +
                "{\"same_person\": true|false, \"confidence\": 0.0-1.0, \"reason\": \"...\"}.";

        Map<String, Object> body = Map.of(
                "model", model,
                "temperature", 0.1,
                "messages", List.of(Map.of(
                        "role", "user",
                        "content", List.of(
                                Map.of("type", "text", "text", prompt),
                                Map.of("type", "image_url", "image_url", Map.of("url", selfieB64)),
                                Map.of("type", "image_url", "image_url", Map.of("url", idB64))
                        )
                ))
        );

        try {
            String payload = json.writeValueAsString(body);
            Request req = new Request.Builder()
                    .url(ENDPOINT)
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .post(RequestBody.create(payload, MediaType.parse("application/json")))
                    .build();
            try (Response res = http.newCall(req).execute()) {
                String rb = res.body() == null ? "" : res.body().string();
                if (!res.isSuccessful()) {
                    log.warn("Vision call failed {}: {}", res.code(), rb);
                    return new FaceMatchResult(false, 0.0, "LLM error: " + res.code());
                }
                JsonNode root = json.readTree(rb);
                String content = root.at("/choices/0/message/content").asText("").trim();
                String jsonStr = extractJson(content);
                JsonNode parsed = json.readTree(jsonStr);
                boolean same = parsed.path("same_person").asBoolean(false);
                double conf = parsed.path("confidence").asDouble(0.0);
                String reason = parsed.path("reason").asText("");
                return new FaceMatchResult(same, conf, reason);
            }
        } catch (Exception e) {
            log.error("Face match failure: {}", e.getMessage());
            return new FaceMatchResult(false, 0.0, "Error: " + e.getMessage());
        }
    }

    private String extractJson(String content) {
        int a = content.indexOf('{');
        int b = content.lastIndexOf('}');
        return (a >= 0 && b > a) ? content.substring(a, b + 1) : "{}";
    }
}
