package com.shaki.notification.config;
import com.shaki.common.exception.GlobalExceptionHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
@Configuration @Import(GlobalExceptionHandler.class)
public class AppConfig {}
