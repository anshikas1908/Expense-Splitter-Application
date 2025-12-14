// Utility Functions and Components

const { useState, useEffect, useCallback } = React;

// Loading Spinner Component
function Spinner() {
    return (
        <div className="flex justify-center items-center p-8">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
}

// Error Message Component
function ErrorMessage({ message, onClose }) {
    if (!message) return null;
    return (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-4 shadow-lg" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{message}</span>
            <span className="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer" onClick={onClose}>
                <svg className="fill-current h-6 w-6 text-red-400" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 2.63a1.2 1.2 0 1 1-1.697-1.697L8.18 10 5.53 7.349a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-2.63a1.2 1.2 0 1 1 1.697 1.697L11.819 10l2.63 2.651a1.2 1.2 0 0 1 0 1.698z"/>
                </svg>
            </span>
        </div>
    );
}

// Success Message Component
function SuccessMessage({ message, onClose }) {
    if (!message) return null;
    return (
        <div className="bg-green-900 border border-green-700 text-green-200 px-4 py-3 rounded-lg relative mb-4 shadow-lg" role="alert">
            <strong className="font-bold">Success: </strong>
            <span className="block sm:inline">{message}</span>
            <span className="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer" onClick={onClose}>
                <svg className="fill-current h-6 w-6 text-green-400" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 2.63a1.2 1.2 0 1 1-1.697-1.697L8.18 10 5.53 7.349a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-2.63a1.2 1.2 0 1 1 1.697 1.697L11.819 10l2.63 2.651a1.2 1.2 0 0 1 0 1.698z"/>
                </svg>
            </span>
        </div>
    );
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Convert BigDecimal or number to JavaScript number
function convertToNumber(value) {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'string') return parseFloat(value) || 0;
    if (typeof value === 'object' && value.toString) {
        // Handle BigDecimal from Java
        return parseFloat(value.toString()) || 0;
    }
    return 0;
}

