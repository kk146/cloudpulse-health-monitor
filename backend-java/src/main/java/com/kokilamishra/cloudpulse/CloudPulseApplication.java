package com.kokilamishra.cloudpulse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@SpringBootApplication
@RestController
@RequestMapping("/api/pulse")
@CrossOrigin(origins = "*")
public class CloudPulseApplication {
    private final List<Map<String, Object>> checks = new CopyOnWriteArrayList<>();

    public static void main(String[] args) {
        SpringApplication.run(CloudPulseApplication.class, args);
    }

    @PostMapping("/check")
    public Map<String, Object> recordCheck(@RequestBody Map<String, Object> body) {
        String service = String.valueOf(body.getOrDefault("service", "api-gateway"));
        int status = Integer.parseInt(String.valueOf(body.getOrDefault("statusCode", 200)));
        int latencyMs = Integer.parseInt(String.valueOf(body.getOrDefault("latencyMs", 120)));
        String health = (status >= 500 || latencyMs > 2000) ? "CRITICAL" : (latencyMs > 800 ? "DEGRADED" : "HEALTHY");
        Map<String, Object> rec = Map.of(
            "service", service, "statusCode", status, "latencyMs", latencyMs,
            "health", health, "checkedAt", Instant.now().toString()
        );
        checks.add(rec);
        return rec;
    }

    @GetMapping("/checks")
    public List<Map<String, Object>> list() { return checks; }
}
