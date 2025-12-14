// Main App Component - Ties everything together

const { useState, useEffect } = React;

function App() {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    
    useEffect(() => {
        // Check authentication on mount
        const currentUser = checkAuth();
        if (currentUser) {
            setUser(currentUser);
        }
    }, []);
    
    // Clear selected group when switching to expenses tab (to show individual expenses)
    useEffect(() => {
        if (activeTab === 'expenses') {
            setSelectedGroup(null);
        }
    }, [activeTab]);
    
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    };
    
    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
    };
    
    const handleUpdateBalance = () => {
        // Refresh statistics when balance is updated
        handleRefresh();
    };
    
    if (!user) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Spinner />
            </div>
        );
    }
    
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <StatisticsDashboard onRefresh={refreshKey} />;
            case 'groups':
                return (
                    <GroupsPage 
                        user={user}
                        selectedGroup={selectedGroup}
                        onSelectGroup={(group) => {
                            setSelectedGroup(group);
                        }}
                        onRefresh={handleRefresh}
                    />
                );
            case 'expenses':
                // Expenses tab ALWAYS shows individual expenses (no group selected)
                return (
                    <ExpensesPage 
                        user={user}
                        selectedGroup={null}
                        onBack={() => {}}
                        onRefresh={handleRefresh}
                    />
                );
            default:
                return <StatisticsDashboard onRefresh={refreshKey} />;
        }
    };
    
    return (
        <div className="min-h-screen">
            <Header user={user} onLogout={handleLogout} onUpdateBalance={handleUpdateBalance} />
            <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderContent()}
            </main>
        </div>
    );
}

// Initialize the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

