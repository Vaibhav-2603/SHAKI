package com.shaki.allinone.messaging;

import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;

import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * Drop-in KafkaTemplate for single-instance mode. Services keep calling
 * {@code kafka.send(topic, key, event)} unchanged; instead of going to a
 * broker, the event is handed to {@link InProcessEventBus}. No Kafka
 * producer is ever created.
 */
public class InProcessKafkaTemplate extends KafkaTemplate<String, Object> {

    private final InProcessEventBus bus;

    public InProcessKafkaTemplate(InProcessEventBus bus) {
        super(new DefaultKafkaProducerFactory<>(
                Map.<String, Object>of(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "in-process:0")));
        this.bus = bus;
    }

    @Override
    public CompletableFuture<SendResult<String, Object>> send(String topic, Object data) {
        return dispatch(topic, null, data);
    }

    @Override
    public CompletableFuture<SendResult<String, Object>> send(String topic, String key, Object data) {
        return dispatch(topic, key, data);
    }

    @Override
    public CompletableFuture<SendResult<String, Object>> send(String topic, Integer partition, String key, Object data) {
        return dispatch(topic, key, data);
    }

    private CompletableFuture<SendResult<String, Object>> dispatch(String topic, String key, Object data) {
        bus.publish(topic, data);
        return CompletableFuture.completedFuture(new SendResult<>(new ProducerRecord<>(topic, key, data), null));
    }
}
