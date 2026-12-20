package com.shaki.common.exception;

import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {
    private final int status;
    private final String code;

    public BusinessException(String message) {
        this(400, "BUSINESS_ERROR", message);
    }

    public BusinessException(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public static BusinessException notFound(String what) {
        return new BusinessException(404, "NOT_FOUND", what + " not found");
    }

    public static BusinessException unauthorized(String msg) {
        return new BusinessException(401, "UNAUTHORIZED", msg);
    }

    public static BusinessException forbidden(String msg) {
        return new BusinessException(403, "FORBIDDEN", msg);
    }

    public static BusinessException badRequest(String msg) {
        return new BusinessException(400, "BAD_REQUEST", msg);
    }
}
