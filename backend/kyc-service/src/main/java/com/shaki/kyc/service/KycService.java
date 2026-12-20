package com.shaki.kyc.service;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import com.shaki.kyc.entity.KycRecord;
import com.shaki.kyc.integration.EmergentVisionClient;
import com.shaki.kyc.repository.KycRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class KycService {

    private final KycRecordRepository repo;
    private final EmergentVisionClient vision;
    private final KafkaTemplate<String, Object> kafka;

    @Value("${shaki.kyc.storage-dir:./data/kyc}") private String storageDir;
    @Value("${shaki.kyc.face-match-threshold:0.75}") private double threshold;

    @Transactional
    public KycRecord submit(String driverId, MultipartFile aadhaar, MultipartFile pan,
                            MultipartFile license, MultipartFile rc, MultipartFile selfie) throws IOException {
        Map<String, byte[]> files = new HashMap<>();
        Map<String, String> names = new HashMap<>();
        addIfPresent(files, names, "aadhaar", aadhaar);
        addIfPresent(files, names, "pan", pan);
        addIfPresent(files, names, "license", license);
        addIfPresent(files, names, "rc", rc);
        addIfPresent(files, names, "selfie", selfie);
        return submitFromBytes(driverId, files, names);
    }

    private void addIfPresent(Map<String, byte[]> files, Map<String, String> names, String kind, MultipartFile f) throws IOException {
        if (f != null && !f.isEmpty()) {
            files.put(kind, f.getBytes());
            names.put(kind, f.getOriginalFilename() == null ? kind + ".jpg" : f.getOriginalFilename());
        }
    }

    @Transactional
    public KycRecord submitFromBytes(String driverId, Map<String, byte[]> files, Map<String, String> filenames) throws IOException {
        Path base = Paths.get(storageDir, driverId);
        Files.createDirectories(base);

        KycRecord rec = repo.findByDriverId(driverId).orElseGet(() -> KycRecord.builder().driverId(driverId).build());
        for (Map.Entry<String, byte[]> e : files.entrySet()) {
            String kind = e.getKey();
            String fname = filenames.getOrDefault(kind, kind + ".jpg");
            String ext = fname.contains(".") ? fname.substring(fname.lastIndexOf('.')) : ".jpg";
            Path target = base.resolve(kind + ext);
            Files.write(target, e.getValue());
            String abs = target.toAbsolutePath().toString();
            switch (kind) {
                case "aadhaar" -> rec.setAadhaarPath(abs);
                case "pan" -> rec.setPanPath(abs);
                case "license" -> rec.setLicensePath(abs);
                case "rc" -> rec.setRcPath(abs);
                case "selfie" -> rec.setSelfiePath(abs);
                default -> log.debug("Unknown kind {}", kind);
            }
        }
        rec.setStatus("SUBMITTED");

        // face match: selfie vs licence photo
        if (rec.getSelfiePath() != null && rec.getLicensePath() != null) {
            try {
                byte[] a = Files.readAllBytes(Paths.get(rec.getSelfiePath()));
                byte[] b = Files.readAllBytes(Paths.get(rec.getLicensePath()));
                var r = vision.compare(a, b);
                rec.setFaceMatchScore(r.score());
                rec.setFaceMatchExplanation(r.explanation());
                boolean pass = r.passed() && r.score() >= threshold;
                rec.setFaceMatchPassed(pass);
                if (pass) rec.setStatus("APPROVED");
                else { rec.setStatus("REJECTED"); rec.setRejectionReason("Face match below threshold"); }
            } catch (Exception e) {
                log.warn("Face match error: {}", e.getMessage());
            }
        }

        KycRecord saved = repo.save(rec);
        kafka.send(KafkaTopics.KYC_SUBMITTED, saved.getId(), DomainEvent.builder()
                .eventId(UUID.randomUUID().toString()).eventType(KafkaTopics.KYC_SUBMITTED)
                .aggregateId(saved.getDriverId()).source("kyc-service").occurredAt(Instant.now())
                .payload(Map.of("driverId", saved.getDriverId(), "status", saved.getStatus(),
                        "score", saved.getFaceMatchScore() == null ? 0.0 : saved.getFaceMatchScore()))
                .build());

        if ("APPROVED".equals(saved.getStatus())) {
            kafka.send(KafkaTopics.KYC_APPROVED, saved.getDriverId(), DomainEvent.builder()
                    .eventId(UUID.randomUUID().toString()).eventType(KafkaTopics.KYC_APPROVED)
                    .aggregateId(saved.getDriverId()).source("kyc-service").occurredAt(Instant.now())
                    .payload(Map.of("driverId", saved.getDriverId())).build());
        }
        return saved;
    }

    public KycRecord get(String driverId) {
        return repo.findByDriverId(driverId).orElseThrow(() -> BusinessException.notFound("kyc"));
    }

    private String save(Path base, String kind, MultipartFile f, String existing) throws IOException {
        if (f == null || f.isEmpty()) return existing;
        String ext = ".bin";
        String orig = f.getOriginalFilename();
        if (orig != null && orig.contains(".")) ext = orig.substring(orig.lastIndexOf('.'));
        Path target = base.resolve(kind + ext);
        Files.copy(f.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        return target.toAbsolutePath().toString();
    }
}
