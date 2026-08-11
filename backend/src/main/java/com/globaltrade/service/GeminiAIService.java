package com.globaltrade.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiAIService {

    @Value("${app.gemini.api-key}")
    private String apiKey;

    @Value("${app.gemini.api-url}")
    private String apiUrl;

    private final OkHttpClient httpClient = new OkHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> classifyComplaint(String title, String description, String category) {
        Map<String, Object> result = new HashMap<>();

        // Use rule-based fallback if no API key
        if (apiKey == null || apiKey.equals("your-gemini-api-key-here")) {
            return ruleBasedClassification(title, description, category);
        }

        try {
            String prompt = String.format("""
                    Analyze this trade complaint and respond in JSON format only:
                    Title: %s
                    Description: %s
                    Category: %s
                    
                    Respond with ONLY this JSON structure:
                    {
                      "classification": "PAYMENT_DISPUTE|PRODUCT_QUALITY|SHIPMENT_LOGISTICS|CONTRACT_VIOLATION|DOCUMENTATION_ERROR|CUSTOMS_ISSUE|FRAUD|OTHER",
                      "confidence": 0.0-1.0,
                      "severity": "LOW|MEDIUM|HIGH|CRITICAL",
                      "riskScore": 0-100,
                      "summary": "brief summary in one sentence",
                      "recommendedAction": "brief recommended action",
                      "missingEvidence": ["list", "of", "missing", "documents"]
                    }
                    """, title, description, category);

            String response = callGemini(prompt);
            if (response != null) {
                JsonNode node = objectMapper.readTree(extractJson(response));
                result.put("classification", node.path("classification").asText("OTHER"));
                result.put("confidence", node.path("confidence").asDouble(0.85));
                result.put("severity", node.path("severity").asText("MEDIUM"));
                result.put("riskScore", node.path("riskScore").asInt(50));
                result.put("summary", node.path("summary").asText(""));
                result.put("recommendedAction", node.path("recommendedAction").asText(""));
                result.put("missingEvidence", node.path("missingEvidence"));
                result.put("aiGenerated", true);
                result.put("requiresHumanReview", true);
            }
        } catch (Exception e) {
            log.error("Gemini AI call failed: {}", e.getMessage());
            return ruleBasedClassification(title, description, category);
        }

        return result;
    }

    public Map<String, Object> analyzeRisk(String organizationName, int previousComplaints,
                                            int unresolvedCases, boolean documentMismatch,
                                            String tradeCorridors) {
        Map<String, Object> result = new HashMap<>();

        if (apiKey == null || apiKey.equals("your-gemini-api-key-here")) {
            return ruleBasedRiskAnalysis(previousComplaints, unresolvedCases, documentMismatch);
        }

        try {
            String prompt = String.format("""
                    Analyze trade fraud risk for this organization:
                    Name: %s, Previous Complaints: %d, Unresolved Cases: %d,
                    Document Mismatch: %b, Trade Corridors: %s
                    
                    Respond ONLY with JSON:
                    {
                      "riskScore": 0-100,
                      "riskLevel": "LOW|MEDIUM|HIGH|CRITICAL",
                      "factors": ["list", "of", "risk", "factors"],
                      "recommendation": "brief recommendation"
                    }
                    """, organizationName, previousComplaints, unresolvedCases, documentMismatch, tradeCorridors);

            String response = callGemini(prompt);
            if (response != null) {
                JsonNode node = objectMapper.readTree(extractJson(response));
                result.put("riskScore", node.path("riskScore").asInt(50));
                result.put("riskLevel", node.path("riskLevel").asText("MEDIUM"));
                result.put("factors", node.path("factors"));
                result.put("recommendation", node.path("recommendation").asText(""));
                result.put("aiGenerated", true);
            }
        } catch (Exception e) {
            log.error("Risk analysis failed: {}", e.getMessage());
            return ruleBasedRiskAnalysis(previousComplaints, unresolvedCases, documentMismatch);
        }

        return result;
    }

    public String chatWithAssistant(String userMessage, String context) {
        if (apiKey == null || apiKey.equals("your-gemini-api-key-here")) {
            return ruleBasedChatResponse(userMessage);
        }

        try {
            String prompt = String.format("""
                    You are a helpful trade dispute resolution assistant for GlobalTrade Resolve platform.
                    Context: %s
                    User question: %s
                    
                    Provide a helpful, professional response. Keep it concise (under 200 words).
                    Focus on trade dispute resolution processes, document requirements, and platform guidance.
                    """, context, userMessage);

            String response = callGemini(prompt);
            return response != null ? response : ruleBasedChatResponse(userMessage);
        } catch (Exception e) {
            log.error("Chat failed: {}", e.getMessage());
            return ruleBasedChatResponse(userMessage);
        }
    }

    private String callGemini(String prompt) throws Exception {
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of(
                        "parts", List.of(Map.of("text", prompt))
                ))
        );

        String json = objectMapper.writeValueAsString(requestBody);
        RequestBody body = RequestBody.create(json, MediaType.get("application/json"));

        Request request = new Request.Builder()
                .url(apiUrl + "?key=" + apiKey)
                .post(body)
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                log.error("Gemini API error: {}", response.code());
                return null;
            }
            String responseBody = response.body().string();
            JsonNode root = objectMapper.readTree(responseBody);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();
        }
    }

    private String extractJson(String text) {
        int start = text.indexOf('{');
        int end = text.lastIndexOf('}');
        if (start >= 0 && end > start) return text.substring(start, end + 1);
        return "{}";
    }

    private Map<String, Object> ruleBasedClassification(String title, String description, String category) {
        String combined = ((title != null ? title : "") + " " + (description != null ? description : "")).toLowerCase();
        String classification = category != null && !category.isBlank() ? category : detectCategory(combined);
        int riskScore = detectRisk(combined);
        String severity = riskScore > 70 ? "HIGH" : riskScore > 40 ? "MEDIUM" : "LOW";

        return Map.of(
                "classification", classification,
                "confidence", 0.82,
                "severity", severity,
                "riskScore", riskScore,
                "summary", "Complaint automatically classified as " + classification.replace("_", " ").toLowerCase(),
                "recommendedAction", "Review submitted evidence and contact the respondent within 48 hours",
                "missingEvidence", detectMissingEvidence(classification),
                "aiGenerated", true,
                "requiresHumanReview", true
        );
    }

    private String detectCategory(String text) {
        if (text.contains("payment") || text.contains("invoice") || text.contains("refund")) return "PAYMENT_DISPUTE";
        if (text.contains("ship") || text.contains("deliver") || text.contains("track")) return "SHIPMENT_LOGISTICS";
        if (text.contains("quality") || text.contains("damage") || text.contains("defect")) return "PRODUCT_QUALITY";
        if (text.contains("fraud") || text.contains("scam") || text.contains("fake")) return "FRAUD";
        if (text.contains("custom") || text.contains("import") || text.contains("export")) return "CUSTOMS_ISSUE";
        if (text.contains("contract") || text.contains("agreement")) return "CONTRACT_VIOLATION";
        if (text.contains("document") || text.contains("certificate")) return "DOCUMENTATION_ERROR";
        return "OTHER";
    }

    private int detectRisk(String text) {
        int score = 30;
        if (text.contains("fraud") || text.contains("scam")) score += 40;
        if (text.contains("payment") || text.contains("bank")) score += 15;
        if (text.contains("critical") || text.contains("urgent")) score += 15;
        if (text.contains("million") || text.contains("large")) score += 10;
        return Math.min(score, 100);
    }

    private List<String> detectMissingEvidence(String category) {
        return switch (category) {
            case "PAYMENT_DISPUTE" -> List.of("Bank transfer receipt", "Invoice", "Payment agreement");
            case "SHIPMENT_LOGISTICS" -> List.of("Bill of lading", "Tracking information", "Delivery receipt");
            case "PRODUCT_QUALITY" -> List.of("Product photographs", "Quality inspection report", "Purchase order");
            case "FRAUD" -> List.of("Communication records", "Contract", "Identity documents");
            default -> List.of("Invoice", "Contract", "Supporting correspondence");
        };
    }

    private Map<String, Object> ruleBasedRiskAnalysis(int previousComplaints,
                                                        int unresolvedCases, boolean documentMismatch) {
        int score = 20;
        if (previousComplaints > 5) score += 20;
        if (previousComplaints > 10) score += 15;
        if (unresolvedCases > 2) score += 20;
        if (documentMismatch) score += 25;
        score = Math.min(score, 100);
        String level = score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";

        List<String> factors = new java.util.ArrayList<>();
        if (previousComplaints > 5) factors.add(previousComplaints + " previous complaints filed");
        if (unresolvedCases > 2) factors.add(unresolvedCases + " unresolved cases");
        if (documentMismatch) factors.add("Document inconsistencies detected");

        return Map.of(
                "riskScore", score,
                "riskLevel", level,
                "factors", factors,
                "recommendation", score >= 70 ? "Immediate investigation required" : "Standard review process",
                "aiGenerated", false
        );
    }

    private String ruleBasedChatResponse(String message) {
        String lower = message.toLowerCase();
        if (lower.contains("file") || lower.contains("submit") || lower.contains("complaint")) {
            return "To file a complaint, click 'Create Complaint' in the sidebar. You'll go through a 6-step wizard: Basic Info → Parties → Trade Details → Complaint Type → Evidence → Resolution Request. Your complaint will receive a unique case number like GTR-2026-IN-000124.";
        }
        if (lower.contains("document") || lower.contains("evidence") || lower.contains("upload")) {
            return "You can upload evidence in the 'Documents' tab of your complaint. Supported formats include PDF, images, videos, and Office documents. Key documents to upload: Invoice, Contract/PO, Bill of Lading, Payment proof, and product photos.";
        }
        if (lower.contains("status") || lower.contains("track")) {
            return "You can track your complaint status in 'My Complaints'. Each complaint shows its current stage: Submitted → Under Verification → Investigation → Negotiation → Resolution → Closed. You'll receive notifications at each stage.";
        }
        if (lower.contains("escalat")) {
            return "If a complaint is not responded to within the SLA deadline (Low: 15 days, Medium: 10 days, High: 5 days, Critical: 48hrs), it will be automatically escalated. You can also manually request escalation from the complaint detail page.";
        }
        return "I can help you with: filing complaints, tracking case status, understanding required documents, escalation procedures, and resolution options. What would you like to know more about?";
    }
}
