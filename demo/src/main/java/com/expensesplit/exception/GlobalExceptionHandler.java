package com.expensesplit.exception;

import com.expensesplit.service.ExpenseService; // Import your custom exception
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;

import java.util.Map; // To create a simple JSON error object
import java.time.LocalDateTime;

/**
 * Global Exception Handler for the application.
 * This class intercepts exceptions thrown by controllers and formats
 * a consistent JSON error response.
 */
@ControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Handles the specific ExpenseValidationException from our service.
     * This is triggered when splits do not match the total amount.
     *
     * @param ex The ExpenseValidationException that was thrown.
     * @return A ResponseEntity with HTTP 400 Bad Request and a JSON body.
     */
    @ExceptionHandler(ExpenseService.ExpenseValidationException.class)
    public ResponseEntity<Object> handleExpenseValidationException(
            ExpenseService.ExpenseValidationException ex, WebRequest request) {
        
        // Create a custom JSON error body
        Map<String, Object> body = Map.of(
                "timestamp", LocalDateTime.now(),
                "status", HttpStatus.BAD_REQUEST.value(),
                "error", "Bad Request",
                "message", ex.getMessage(), // This is the specific error message
                "path", request.getDescription(false).replace("uri=", "")
        );

        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    /**
     * Handles IllegalStateException (e.g., admin-only operations).
     */
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Object> handleIllegalStateException(IllegalStateException ex, WebRequest request) {
        Map<String, Object> body = Map.of(
                "timestamp", LocalDateTime.now(),
                "status", HttpStatus.FORBIDDEN.value(),
                "error", "Forbidden",
                "message", ex.getMessage(),
                "path", request.getDescription(false).replace("uri=", "")
        );
        return new ResponseEntity<>(body, HttpStatus.FORBIDDEN);
    }

    /**
     * Handles IllegalArgumentException (e.g., invalid input).
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Object> handleIllegalArgumentException(IllegalArgumentException ex, WebRequest request) {
        Map<String, Object> body = Map.of(
                "timestamp", LocalDateTime.now(),
                "status", HttpStatus.BAD_REQUEST.value(),
                "error", "Bad Request",
                "message", ex.getMessage(),
                "path", request.getDescription(false).replace("uri=", "")
        );
        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    /**
     * Handles MongoDB connection exceptions.
     */
    @ExceptionHandler({org.springframework.data.mongodb.UncategorizedMongoDbException.class, 
                      com.mongodb.MongoException.class})
    public ResponseEntity<Object> handleMongoException(Exception ex, WebRequest request) {
        String message = ex.getMessage();
        String userMessage = "Database connection failed. ";
        
        if (message != null) {
            if (message.contains("Timed out") || message.contains("timeout")) {
                userMessage += "Connection timeout. Please check your MongoDB connection settings and network.";
            } else if (message.contains("authentication") || message.contains("credentials")) {
                userMessage += "Authentication failed. Please check MongoDB credentials.";
            } else if (message.contains("SRV record")) {
                userMessage += "DNS resolution failed. Please check MongoDB Atlas connection string.";
            } else {
                userMessage += message;
            }
        }
        
        Map<String, Object> body = Map.of(
                "timestamp", LocalDateTime.now(),
                "status", HttpStatus.SERVICE_UNAVAILABLE.value(),
                "error", "Service Unavailable",
                "message", userMessage,
                "path", request.getDescription(false).replace("uri=", "")
        );

        return new ResponseEntity<>(body, HttpStatus.SERVICE_UNAVAILABLE);
    }

    /**
     * Handles all other generic exceptions (e.g., NullPointerException).
     * This is a catch-all for any unexpected errors.
     *
     * @param ex The generic Exception.
     * @return A ResponseEntity with HTTP 500 Internal Server Error.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleGlobalException(Exception ex, WebRequest request) {
        String message = ex.getMessage();
        String errorMessage = "An unexpected error occurred";
        
        if (message != null) {
            if (message.contains("Mongo") || message.contains("database")) {
                errorMessage = "Database error: " + message;
            } else {
                errorMessage += ": " + message;
            }
        }
        
        Map<String, Object> body = Map.of(
                "timestamp", LocalDateTime.now(),
                "status", HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "error", "Internal Server Error",
                "message", errorMessage,
                "path", request.getDescription(false).replace("uri=", "")
        );

        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}

