// Statistics Dashboard Components with Charts

const { useState, useEffect, useRef } = React;

// Store chart instances to destroy them before recreating
let chartInstances = {
    categoryChart: null,
    paymentStatusChart: null,
    monthlyChart: null
};

function StatisticsDashboard({ onRefresh }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const categoryChartRef = useRef(null);
    const paymentStatusChartRef = useRef(null);
    const monthlyChartRef = useRef(null);
    
    useEffect(() => {
        loadStatistics();
    }, [onRefresh]);
    
    const loadStatistics = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await API.getStatistics();
            console.log('Statistics data received:', data); // Debug log
            setStats(data);
        } catch (err) {
            console.error('Error loading statistics:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
        if (stats && Chart && !loading) {
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                renderCharts();
            }, 100);
        }
        
        // Cleanup: destroy charts when component unmounts
        return () => {
            Object.values(chartInstances).forEach(chart => {
                if (chart) {
                    chart.destroy();
                }
            });
            chartInstances = {
                categoryChart: null,
                paymentStatusChart: null,
                monthlyChart: null
            };
        };
    }, [stats, loading]);
    
    const renderCharts = () => {
        // Destroy existing charts before creating new ones
        if (chartInstances.categoryChart) chartInstances.categoryChart.destroy();
        if (chartInstances.paymentStatusChart) chartInstances.paymentStatusChart.destroy();
        if (chartInstances.monthlyChart) chartInstances.monthlyChart.destroy();
        
        // Category Expenses Chart (Pie Chart)
        if (categoryChartRef.current && stats.expensesByCategory && Object.keys(stats.expensesByCategory).length > 0) {
            const ctx = categoryChartRef.current.getContext('2d');
            const categories = Object.keys(stats.expensesByCategory);
            const amounts = Object.values(stats.expensesByCategory).map(v => 
                typeof v === 'number' ? v : parseFloat(v)
            );
            
            chartInstances.categoryChart = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: categories,
                    datasets: [{
                        data: amounts,
                        backgroundColor: [
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(239, 68, 68, 0.8)',
                            'rgba(245, 158, 11, 0.8)',
                            'rgba(139, 92, 246, 0.8)',
                            'rgba(236, 72, 153, 0.8)'
                        ],
                        borderColor: 'rgba(59, 130, 246, 1)',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: { color: '#e5e7eb' },
                            position: 'right'
                        },
                        title: {
                            display: true,
                            text: 'Expenses by Category',
                            color: '#60a5fa',
                            font: { size: 16 }
                        }
                    }
                }
            });
        }
        
        // Payment Status Chart (Bar Chart)
        if (paymentStatusChartRef.current && stats.paymentStatus) {
            const ctx = paymentStatusChartRef.current.getContext('2d');
            
            chartInstances.paymentStatusChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Paid', 'Unpaid'],
                    datasets: [{
                        label: 'Number of Splits',
                        data: [stats.paymentStatus.paid || 0, stats.paymentStatus.unpaid || 0],
                        backgroundColor: [
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(239, 68, 68, 0.8)'
                        ],
                        borderColor: [
                            'rgba(16, 185, 129, 1)',
                            'rgba(239, 68, 68, 1)'
                        ],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: { color: '#e5e7eb' },
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Payment Status',
                            color: '#60a5fa',
                            font: { size: 16 }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: '#9ca3af' },
                            grid: { color: 'rgba(59, 130, 246, 0.1)' }
                        },
                        x: {
                            ticks: { color: '#9ca3af' },
                            grid: { color: 'rgba(59, 130, 246, 0.1)' }
                        }
                    }
                }
            });
        }
        
        // Monthly Spending Chart (Bar Chart)
        if (monthlyChartRef.current && stats.monthlySpending && Object.keys(stats.monthlySpending).length > 0) {
            const ctx = monthlyChartRef.current.getContext('2d');
            const months = Object.keys(stats.monthlySpending).sort();
            const amounts = months.map(m => {
                const val = stats.monthlySpending[m];
                return typeof val === 'number' ? val : parseFloat(val);
            });
            
            chartInstances.monthlyChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: months.map(m => new Date(m + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })),
                    datasets: [{
                        label: 'Amount Spent',
                        data: amounts,
                        backgroundColor: 'rgba(59, 130, 246, 0.8)',
                        borderColor: 'rgba(59, 130, 246, 1)',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: { color: '#e5e7eb' },
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Monthly Spending',
                            color: '#60a5fa',
                            font: { size: 16 }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { 
                                color: '#9ca3af',
                                callback: function(value) {
                                    return '$' + value.toFixed(2);
                                }
                            },
                            grid: { color: 'rgba(59, 130, 246, 0.1)' }
                        },
                        x: {
                            ticks: { color: '#9ca3af' },
                            grid: { color: 'rgba(59, 130, 246, 0.1)' }
                        }
                    }
                }
            });
        }
    };
    
    if (loading) {
        return (
            <div className="space-y-6">
                <Card>
                    <div className="flex justify-center items-center h-64">
                        <Spinner />
                    </div>
                </Card>
            </div>
        );
    }
    
    if (error) {
        return (
            <Card>
                <div className="text-red-400">Error loading statistics: {error}</div>
                <Button onClick={loadStatistics} className="mt-4">Retry</Button>
            </Card>
        );
    }
    
    if (!stats) {
        return (
            <Card>
                <div className="text-gray-400">No statistics available</div>
            </Card>
        );
    }
    
    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <div className="text-gray-400 text-sm mb-1">Total Spent</div>
                    <div className="text-3xl font-bold text-green-400">
                        {formatCurrency(convertToNumber(stats.totalSpent))}
                    </div>
                </Card>
                <Card>
                    <div className="text-gray-400 text-sm mb-1">Total Owed</div>
                    <div className="text-3xl font-bold text-red-400">
                        {formatCurrency(convertToNumber(stats.totalOwed))}
                    </div>
                </Card>
                <Card>
                    <div className="text-gray-400 text-sm mb-1">Remaining Balance</div>
                    <div className={`text-3xl font-bold ${
                        convertToNumber(stats.netBalance || 0) >= 0 
                            ? 'text-blue-400' 
                            : 'text-yellow-400'
                    }`}>
                        {formatCurrency(convertToNumber(stats.netBalance || 0))}
                    </div>
                    {stats.initialNetBalance && (
                        <div className="text-xs text-gray-500 mt-1">
                            Initial: {formatCurrency(convertToNumber(stats.initialNetBalance))}
                        </div>
                    )}
                </Card>
            </div>
            
            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Pie Chart */}
                <Card>
                    <div className="h-64">
                        {stats.expensesByCategory && Object.keys(stats.expensesByCategory).length > 0 ? (
                            <canvas ref={categoryChartRef}></canvas>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No category data available
                            </div>
                        )}
                    </div>
                </Card>
                
                {/* Payment Status Bar Chart */}
                <Card>
                    <div className="h-64">
                        {stats.paymentStatus ? (
                            <canvas ref={paymentStatusChartRef}></canvas>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No payment data available
                            </div>
                        )}
                    </div>
                </Card>
                
                {/* Monthly Spending Chart */}
                <Card className="lg:col-span-2">
                    <div className="h-64">
                        {stats.monthlySpending && Object.keys(stats.monthlySpending).length > 0 ? (
                            <canvas ref={monthlyChartRef}></canvas>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No monthly spending data available
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}

