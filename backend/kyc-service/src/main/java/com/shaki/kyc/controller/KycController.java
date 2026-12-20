package com.shaki.kyc.controller;

import com.shaki.common.exception.BusinessException;
import com.shaki.kyc.entity.KycRecord;
import com.shaki.kyc.service.KycService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Paths;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class KycController {

    private final KycService svc;

    /**
     * Frontend-compatible JSON endpoint used by DriverOnboarding.jsx.
     * Body: { full_name, phone, vehicle_number, city,
     *         docs: [ { kind:"aadhaar"|"pan"|"license"|"rc"|"selfie", filename, data_url } ] }
     */
    @PostMapping({"/driver/kyc", "/kyc"})
    public Map<String, Object> submitJson(HttpServletRequest req, @RequestBody Map<String, Object> body) throws IOException {
        String driverId = firstNonBlank(
                str(body.get("driver_id")), str(body.get("driverId")),
                req.getHeader("X-User-Id"),
                str(body.get("phone")),
                "drv-" + UUID.randomUUID().toString().substring(0, 8)
        );

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> docs = (List<Map<String, Object>>) body.getOrDefault("docs", List.of());

        Map<String, byte[]> filesByKind = new HashMap<>();
        Map<String, String> filenamesByKind = new HashMap<>();
        for (Map<String, Object> d : docs) {
            String kind = str(d.get("kind"));
            String dataUrl = str(d.get("data_url"));
            String filename = str(d.get("filename"));
            if (kind == null || dataUrl == null) continue;
            byte[] bytes = decodeDataUrl(dataUrl);
            if (bytes != null) {
                filesByKind.put(kind, bytes);
                filenamesByKind.put(kind, filename == null ? kind + ".jpg" : filename);
            }
        }

        KycRecord rec = svc.submitFromBytes(driverId, filesByKind, filenamesByKind);

        // FE polls status.face_match — return payload with both id and camelCase alias
        Map<String, Object> out = new HashMap<>();
        out.put("id", rec.getDriverId());
        out.put("driverId", rec.getDriverId());
        out.put("status", rec.getStatus() == null ? "PENDING" : rec.getStatus().toLowerCase());
        out.put("face_match", Map.of(
                "passed", rec.isFaceMatchPassed(),
                "score", rec.getFaceMatchScore() == null ? 0 : rec.getFaceMatchScore(),
                "explanation", rec.getFaceMatchExplanation() == null ? "" : rec.getFaceMatchExplanation()
        ));
        return out;
    }

    @GetMapping({"/driver/kyc/{driverId}", "/kyc/{driverId}"})
    public Map<String, Object> get(@PathVariable String driverId) {
        KycRecord rec = svc.get(driverId);
        Map<String, Object> out = new HashMap<>();
        out.put("id", rec.getDriverId());
        out.put("driverId", rec.getDriverId());
        out.put("status", rec.getStatus() == null ? "PENDING" : rec.getStatus().toLowerCase());
        out.put("face_match", Map.of(
                "passed", rec.isFaceMatchPassed(),
                "score", rec.getFaceMatchScore() == null ? 0 : rec.getFaceMatchScore(),
                "explanation", rec.getFaceMatchExplanation() == null ? "" : rec.getFaceMatchExplanation()
        ));
        return out;
    }

    /** Legacy multipart endpoint still available. */
    @PostMapping(value = "/kyc/multipart", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public KycRecord submitMultipart(HttpServletRequest req,
                                     @RequestParam(required = false) String driverId,
                                     @RequestPart(required = false) MultipartFile aadhaar,
                                     @RequestPart(required = false) MultipartFile pan,
                                     @RequestPart(required = false) MultipartFile license,
                                     @RequestPart(required = false) MultipartFile rc,
                                     @RequestPart(required = false) MultipartFile selfie) throws IOException {
        if (driverId == null) driverId = req.getHeader("X-User-Id");
        if (driverId == null) throw BusinessException.badRequest("driverId required");
        return svc.submit(driverId, aadhaar, pan, license, rc, selfie);
    }

    @GetMapping("/kyc/{driverId}/doc/{kind}")
    public ResponseEntity<Resource> doc(@PathVariable String driverId, @PathVariable String kind) {
        KycRecord k = svc.get(driverId);
        String path = switch (kind) {
            case "aadhaar" -> k.getAadhaarPath();
            case "pan" -> k.getPanPath();
            case "license" -> k.getLicensePath();
            case "rc" -> k.getRcPath();
            case "selfie" -> k.getSelfiePath();
            default -> null;
        };
        if (path == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new FileSystemResource(Paths.get(path)));
    }

    @GetMapping("/kyc/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }

    /* helpers */
    private String str(Object o) { return o == null ? null : String.valueOf(o); }
    private String firstNonBlank(String... xs) {
        for (String s : xs) if (s != null && !s.isBlank()) return s;
        return null;
    }
    private byte[] decodeDataUrl(String dataUrl) {
        try {
            int idx = dataUrl.indexOf(",");
            String b64 = idx >= 0 ? dataUrl.substring(idx + 1) : dataUrl;
            return Base64.getDecoder().decode(b64);
        } catch (Exception e) {
            log.warn("Bad data URL: {}", e.getMessage());
            return null;
        }
    }
}
