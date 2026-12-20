package com.shaki.allinone.messaging;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeansException;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.context.ApplicationContext;
import org.springframework.context.ApplicationContextAware;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.ClassUtils;
import org.springframework.util.ReflectionUtils;

import java.lang.reflect.Method;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Replaces the Kafka broker when all services run in one JVM.
 * Finds every {@code @KafkaListener} method in {@code com.shaki} beans and,
 * for each published event, calls the listeners subscribed to that topic
 * on a background thread (after the sender's DB transaction commits),
 * the same fire-and-forget behaviour the services had with Kafka.
 */
@Slf4j
@Component
public class InProcessEventBus implements ApplicationContextAware, DisposableBean {

    private record Target(String beanName, Method method) {}

    private ConfigurableListableBeanFactory beanFactory;
    private ApplicationContext context;
    private volatile Map<String, List<Target>> routes;
    private final ObjectMapper fallbackMapper = new ObjectMapper().findAndRegisterModules();

    private final ExecutorService executor = Executors.newFixedThreadPool(2, r -> {
        Thread t = new Thread(r, "shaki-event-bus");
        t.setDaemon(true);
        return t;
    });

    @Override
    public void setApplicationContext(ApplicationContext ctx) throws BeansException {
        this.context = ctx;
        this.beanFactory = ((ConfigurableApplicationContext) ctx).getBeanFactory();
    }

    public void publish(String topic, Object event) {
        Runnable task = () -> deliver(topic, event);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { executor.submit(task); }
            });
        } else {
            executor.submit(task);
        }
    }

    private void deliver(String topic, Object event) {
        List<Target> targets = routes().getOrDefault(topic, List.of());
        if (targets.isEmpty()) log.debug("[event-bus] {} has no listeners", topic);
        for (Target t : targets) {
            try {
                Object bean = beanFactory.getBean(t.beanName());
                Class<?> paramType = t.method().getParameterTypes()[0];
                Object arg = paramType.isInstance(event) ? event
                        : paramType == String.class ? mapper().writeValueAsString(event)
                        : mapper().convertValue(event, paramType);
                ReflectionUtils.makeAccessible(t.method());
                t.method().invoke(bean, arg);
                log.debug("[event-bus] {} -> {}.{}", topic, t.beanName(), t.method().getName());
            } catch (Exception e) {
                Throwable cause = e.getCause() != null ? e.getCause() : e;
                log.warn("[event-bus] listener {}.{} failed for {}: {}",
                        t.beanName(), t.method().getName(), topic, cause.toString());
            }
        }
    }

    private ObjectMapper mapper() {
        try { return context.getBean(ObjectMapper.class); }
        catch (Exception e) { return fallbackMapper; }
    }

    /** Builds topic -> listener table once, from bean definitions (works with lazy beans). */
    private Map<String, List<Target>> routes() {
        Map<String, List<Target>> r = routes;
        if (r != null) return r;
        synchronized (this) {
            if (routes != null) return routes;
            Map<String, List<Target>> table = new HashMap<>();
            for (String name : beanFactory.getBeanDefinitionNames()) {
                Class<?> type;
                try { type = beanFactory.getType(name, false); } catch (Exception e) { continue; }
                if (type == null) continue;
                type = ClassUtils.getUserClass(type);
                if (!type.getName().startsWith("com.shaki.")) continue;
                for (Method m : ReflectionUtils.getUniqueDeclaredMethods(type)) {
                    Set<KafkaListener> anns = AnnotatedElementUtils.findMergedRepeatableAnnotations(m, KafkaListener.class);
                    if (anns.isEmpty() || m.getParameterCount() != 1) continue;
                    for (KafkaListener l : anns) {
                        for (String topic : l.topics()) {
                            String resolved = context.getEnvironment().resolvePlaceholders(topic);
                            table.computeIfAbsent(resolved, k -> new ArrayList<>()).add(new Target(name, m));
                        }
                    }
                }
            }
            table.forEach((topic, list) -> log.info("[event-bus] topic '{}' -> {} listener(s)", topic, list.size()));
            routes = table;
            return table;
        }
    }

    @Override
    public void destroy() { executor.shutdownNow(); }
}
