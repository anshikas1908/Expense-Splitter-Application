// Shared UI Components

const { useState, useEffect } = React;

// Header Component with user info and logout
function Header({ user, onLogout, onUpdateBalance }) {
    const [showBalanceModal, setShowBalanceModal] = useState(false);
    const [newBalance, setNewBalance] = useState('');
    const [updating, setUpdating] = useState(false);
    
    const handleUpdateBalance = async (e) => {
        e.preventDefault();
        setUpdating(true);
        try {
            await API.updateNetBalance(parseFloat(newBalance));
            setShowBalanceModal(false);
            setNewBalance('');
            if (onUpdateBalance) onUpdateBalance();
            alert('Net balance updated successfully!');
        } catch (err) {
            alert(`Error: ${err.message}`);
        } finally {
            setUpdating(false);
        }
    };
    
    return (
        <>
            <header className="bg-gray-900 border-b border-blue-600 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div className="flex items-center space-x-4">
                            <h1 className="text-2xl font-bold text-blue-400">💰 Expense Splitter</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="text-sm text-gray-400">Logged in as</p>
                                <p className="text-blue-400 font-semibold">{user?.name || user?.userId || 'User'}</p>
                            </div>
                            <Button 
                                variant="secondary"
                                onClick={() => setShowBalanceModal(true)}
                                className="text-sm"
                            >
                                Update Balance
                            </Button>
                            <button
                                onClick={onLogout}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>
            
            <Modal
                isOpen={showBalanceModal}
                onClose={() => {
                    setShowBalanceModal(false);
                    setNewBalance('');
                }}
                title="Update Net Balance"
            >
                <form onSubmit={handleUpdateBalance}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                New Net Balance
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                value={newBalance}
                                onChange={(e) => setNewBalance(e.target.value)}
                                required
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter your current balance"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                This is your wallet balance. Individual expenses will be deducted from this.
                            </p>
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    setShowBalanceModal(false);
                                    setNewBalance('');
                                }}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={updating}>
                                {updating ? 'Updating...' : 'Update Balance'}
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>
        </>
    );
}

// Navigation Tabs Component
function NavigationTabs({ activeTab, onTabChange }) {
    const tabs = [
        { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
        { id: 'groups', label: '👥 Groups', icon: '👥' },
        { id: 'expenses', label: '💵 Expenses', icon: '💵' }
    ];

    return (
        <div className="bg-gray-900 border-b border-blue-600">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <nav className="flex space-x-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`px-6 py-3 font-medium transition duration-200 ${
                                activeTab === tab.id
                                    ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-800'
                                    : 'text-gray-400 hover:text-blue-300 hover:bg-gray-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
}

// Card Component
function Card({ children, className = '' }) {
    return (
        <div className={`bg-gray-900 border border-blue-600 rounded-lg shadow-xl p-6 ${className}`}>
            {children}
        </div>
    );
}

// Button Component
function Button({ children, onClick, variant = 'primary', className = '', disabled = false, type = 'button' }) {
    const variants = {
        primary: 'bg-blue-600 hover:bg-blue-700 text-white',
        success: 'bg-green-600 hover:bg-green-700 text-white',
        danger: 'bg-red-600 hover:bg-red-700 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-white'
    };
    
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${variants[variant]} font-semibold py-2 px-4 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        >
            {children}
        </button>
    );
}

// Modal Component
function Modal({ isOpen, onClose, title, children }) {
    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-blue-600 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-blue-600">
                    <h2 className="text-2xl font-bold text-blue-400">{title}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white text-2xl"
                    >
                        ×
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
}

