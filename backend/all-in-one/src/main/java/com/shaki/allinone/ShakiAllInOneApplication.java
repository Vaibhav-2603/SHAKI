package com.shaki.allinone;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.FullyQualifiedAnnotationBeanNameGenerator;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.cache.annotation.EnableCaching;

/**
 * Runs all SHAKI business services inside one JVM.
 *
 * <ul>
 *   <li>Scans every {@code com.shaki.*} package (all 13 services + common-lib).</li>
 *   <li>Uses fully-qualified bean names, because several services contain classes
 *       with the same simple name (e.g. {@code AppConfig}, {@code TwilioSmsClient}).</li>
 *   <li>Kafka auto-configuration is switched off; {@code InProcessKafkaTemplate}
 *       delivers events straight to the existing {@code @KafkaListener} methods.</li>
 * </ul>
 */
@SpringBootApplication(scanBasePackages = "com.shaki", exclude = KafkaAutoConfiguration.class)
@EnableJpaRepositories(basePackages = "com.shaki")
@EntityScan(basePackages = "com.shaki")
@EnableAsync
@EnableCaching
public class ShakiAllInOneApplication {

    public static void main(String[] args) {
        new SpringApplicationBuilder(ShakiAllInOneApplication.class)
                .beanNameGenerator(new FullyQualifiedAnnotationBeanNameGenerator())
                .run(args);
    }
}
