package com.shaki.allinone.config;

import com.shaki.allinone.messaging.InProcessEventBus;
import com.shaki.allinone.messaging.InProcessKafkaTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;
import java.util.List;

@Configuration
public class AllInOneConfig {

    @Bean
    public KafkaTemplate<String, Object> kafkaTemplate(InProcessEventBus bus) {
        return new InProcessKafkaTemplate(bus);
    }

    /**
     * CORS used to live in the API gateway. Origins come from CORS_ORIGINS
     * (comma separated; wildcards like https://*.vercel.app are allowed).
     */
    @Bean
    public FilterRegistrationBean<CorsFilter> corsFilter(
            @Value("${shaki.cors.allowed-origins}") String origins) {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOriginPatterns(Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("*"));
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", cfg);
        FilterRegistrationBean<CorsFilter> reg = new FilterRegistrationBean<>(new CorsFilter(src));
        reg.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return reg;
    }
}
