package com.shaki.common.constant;

public final class KafkaTopics {
    private KafkaTopics() {}

    public static final String USER_REGISTERED = "shaki.user.registered";
    public static final String DRIVER_REGISTERED = "shaki.driver.registered";
    public static final String RIDE_REQUESTED = "shaki.ride.requested";
    public static final String RIDE_ACCEPTED = "shaki.ride.accepted";
    public static final String RIDE_STARTED = "shaki.ride.started";
    public static final String RIDE_COMPLETED = "shaki.ride.completed";
    public static final String RIDE_CANCELLED = "shaki.ride.cancelled";
    public static final String LOCATION_UPDATED = "shaki.location.updated";
    public static final String SOS_TRIGGERED = "shaki.sos.triggered";
    public static final String PAYMENT_COMPLETED = "shaki.payment.completed";
    public static final String KYC_SUBMITTED = "shaki.kyc.submitted";
    public static final String KYC_APPROVED = "shaki.kyc.approved";
    public static final String NOTIFICATION_SEND = "shaki.notification.send";
    public static final String CHAT_MESSAGE = "shaki.chat.message";
    public static final String REVIEW_CREATED = "shaki.review.created";
    public static final String ANALYTICS_EVENT = "shaki.analytics.event";
}
