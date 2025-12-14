// Expense Management Components

const { useState, useEffect } = React;

// Monthly Expense Summary Component
function MonthlyExpenseSummary({ expenses, user }) {
    // Group expenses by month and calculate totals
    const monthlyData = expenses.reduce((acc, expense) => {
        if (!expense.date || expense.paidByUserId !== user.userId) return acc;
        
        const date = new Date(expense.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        if (!acc[monthKey]) {
            acc[monthKey] = {
                monthName,
                total: 0,
                expenses: [],
                categoryBreakdown: {}
            };
        }
        
        const amount = parseFloat(expense.totalAmount) || 0;
        acc[monthKey].total += amount;
        acc[monthKey].expenses.push({
            id: expense.id,
            date: expense.date,
            description: expense.description || 'No description',
            amount: amount
        });
        
        // Category breakdown (using description as category)
        const category = expense.description || 'Other';
        acc[monthKey].categoryBreakdown[category] = 
            (acc[monthKey].categoryBreakdown[category] || 0) + amount;
        
        return acc;
    }, {});
    
    // Sort months (most recent first)
    const sortedMonths = Object.keys(monthlyData).sort().reverse();
    
    return (
        <div className="space-y-6 mb-8">
            <Card>
                <h3 className="text-2xl font-bold text-blue-400 mb-6">Monthly Expense Summary</h3>
                
                {sortedMonths.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                        No expenses found for this period
                    </div>
                ) : (
                    <div className="space-y-6">
                        {sortedMonths.map(monthKey => {
                            const month = monthlyData[monthKey];
                            return (
                                <div key={monthKey} className="border border-blue-600 rounded-lg p-6 bg-gray-800">
                                    {/* Month Header */}
                                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-blue-600">
                                        <h4 className="text-xl font-bold text-blue-300">{month.monthName}</h4>
                                        <div className="text-right">
                                            <div className="text-sm text-gray-400">Total Spent</div>
                                            <div className="text-2xl font-bold text-green-400">
                                                {formatCurrency(month.total)}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Category Breakdown */}
                                    <div className="mb-4">
                                        <h5 className="text-sm font-semibold text-gray-400 mb-2">Spending by Category:</h5>
                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                                            {Object.entries(month.categoryBreakdown)
                                                .sort((a, b) => b[1] - a[1])
                                                .map(([category, amount]) => (
                                                    <div key={category} className="bg-gray-900 p-2 rounded">
                                                        <div className="text-xs text-gray-400 truncate">{category}</div>
                                                        <div className="text-sm font-semibold text-blue-300">
                                                            {formatCurrency(amount)}
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                    
                                    {/* Detailed Expense Table */}
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="border-b border-blue-600">
                                                    <th className="pb-2 text-sm font-semibold text-gray-400">Date</th>
                                                    <th className="pb-2 text-sm font-semibold text-gray-400">Description</th>
                                                    <th className="pb-2 text-sm font-semibold text-gray-400 text-right">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {month.expenses
                                                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                                                    .map(expense => (
                                                        <tr key={expense.id} className="border-b border-gray-700 hover:bg-gray-900">
                                                            <td className="py-2 text-sm text-gray-300">
                                                                {formatDate(expense.date)}
                                                            </td>
                                                            <td className="py-2 text-sm text-white">
                                                                {expense.description}
                                                            </td>
                                                            <td className="py-2 text-sm text-green-400 text-right font-semibold">
                                                                {formatCurrency(expense.amount)}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                {/* Total Row */}
                                                <tr className="border-t-2 border-blue-600 font-bold">
                                                    <td colSpan="2" className="py-3 text-sm text-gray-300">
                                                        Total for {month.monthName}
                                                    </td>
                                                    <td className="py-3 text-sm text-green-400 text-right">
                                                        {formatCurrency(month.total)}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>
        </div>
    );
}

function ExpensesPage({ user, selectedGroup, onBack, onRefresh }) {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    
    // Form state
    const [description, setDescription] = useState('');
    const [totalAmount, setTotalAmount] = useState('');
    const [splits, setSplits] = useState([{ userId: '', amountOwed: '' }]);
    const [isSplitEqually, setIsSplitEqually] = useState(false);
    const [calculatedAmounts, setCalculatedAmounts] = useState([]);
    
    useEffect(() => {
        loadExpenses();
    }, [selectedGroup]);
    
    useEffect(() => {
        if (isSplitEqually && totalAmount && splits.length > 0 && selectedGroup) {
            const total = parseFloat(totalAmount) || 0;
            // Filter out the creator from splits calculation
            const splitsExcludingCreator = splits.filter(s => s.userId !== user.userId && s.userId.trim() !== '');
            const numSplits = splitsExcludingCreator.length;
            
            if (numSplits > 0 && selectedGroup.members) {
                // Calculate total number of people in the group (including creator)
                const totalPeopleInGroup = selectedGroup.members.length;
                // Amount per person (including creator)
                const amountPerPerson = total / totalPeopleInGroup;
                // Creator's share (they already paid this)
                const creatorShare = amountPerPerson;
                // Remaining amount to split among others
                const remainingAmount = total - creatorShare;
                // Amount each of the other members should pay
                const amountPerOtherMember = remainingAmount / numSplits;
                
                const roundedAmount = Math.floor(amountPerOtherMember * 100) / 100;
                const remainder = remainingAmount - (roundedAmount * numSplits);
                
                const newAmounts = splits.map((split) => {
                    // If this split is for the creator, set to 0 (they already paid)
                    if (split.userId === user.userId) {
                        return '0.00';
                    }
                    // Find the index in the filtered list
                    const filteredIndex = splitsExcludingCreator.findIndex(s => s.userId === split.userId);
                    if (filteredIndex === 0) {
                        return (roundedAmount + remainder).toFixed(2);
                    }
                    return roundedAmount.toFixed(2);
                });
                setCalculatedAmounts(newAmounts);
            }
        }
    }, [totalAmount, splits.length, isSplitEqually, user.userId, selectedGroup]);
    
    const loadExpenses = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await API.getExpenses(selectedGroup?.id);
            // For individual expenses, filter to only show expenses paid by the current user
            if (!selectedGroup) {
                const userExpenses = data.filter(expense => expense.paidByUserId === user.userId);
                setExpenses(userExpenses);
            } else {
                setExpenses(data);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    const handleCreateExpense = async (e) => {
        e.preventDefault();
        setError(null);
        
        // For group expenses, exclude the creator from splits (they already paid)
        let finalSplits = [];
        if (selectedGroup) {
            if (isSplitEqually) {
                const total = parseFloat(totalAmount) || 0;
                // Calculate based on total group members (including creator)
                const totalPeopleInGroup = selectedGroup.members ? selectedGroup.members.length : splits.length + 1;
                
                // Use cents for exact calculation
                const totalCents = Math.round(total * 100);
                const amountPerPersonCents = Math.floor(totalCents / totalPeopleInGroup);
                const creatorShareCents = amountPerPersonCents;
                const remainingCents = totalCents - creatorShareCents;
                
                // Filter out creator from splits
                const validSplits = splits.filter(s => s.userId !== user.userId && s.userId.trim() !== '');
                const numSplits = validSplits.length;
                const amountPerOtherCents = Math.floor(remainingCents / numSplits);
                const remainderCents = remainingCents - (amountPerOtherCents * numSplits);
                
                // Distribute amounts to other members
                finalSplits = validSplits.map((split, index) => {
                    let amountCents = amountPerOtherCents;
                    if (index === 0) {
                        amountCents = amountPerOtherCents + remainderCents;
                    }
                    return {
                        userId: split.userId,
                        amountOwed: amountCents / 100 // Convert back to dollars
                    };
                });
                
                // Calculate splits total in cents before adding creator
                // Convert all existing splits to cents for exact calculation
                let splitsTotalCentsBeforeCreator = 0;
                const splitsInCents = finalSplits.map(split => {
                    const cents = Math.round(parseFloat(split.amountOwed) * 100);
                    splitsTotalCentsBeforeCreator += cents;
                    return { userId: split.userId, amountCents: cents };
                });
                
                // Calculate creator share in cents for exact calculation
                const creatorShareCentsFinal = totalCents - splitsTotalCentsBeforeCreator;
                
                // Convert all back to dollars - round to 2 decimal places for BigDecimal precision
                finalSplits = splitsInCents.map(s => ({
                    userId: s.userId,
                    amountOwed: Math.round((s.amountCents / 100) * 100) / 100
                }));
                
                // Backend expects splits to sum to total, so add creator's share
                // Round to 2 decimal places for BigDecimal precision
                finalSplits.push({
                    userId: user.userId,
                    amountOwed: Math.round((creatorShareCentsFinal / 100) * 100) / 100
                });
                
                // Final verification in cents (should be exact now)
                let verifyTotalCents = splitsTotalCentsBeforeCreator + creatorShareCentsFinal;
                if (verifyTotalCents !== totalCents) {
                    console.error('Calculation mismatch:', { verifyTotalCents, totalCents, difference: totalCents - verifyTotalCents });
                }
            } else {
                finalSplits = splits
                    .map(s => ({
                        userId: s.userId,
                        amountOwed: parseFloat(s.amountOwed || 0)
                    }))
                    .filter(s => s.userId !== user.userId && s.userId.trim() !== '' && s.amountOwed > 0);
                
                // Backend expects splits to sum to total, so add creator's share for validation
                if (selectedGroup && finalSplits.length > 0) {
                    const total = parseFloat(totalAmount) || 0;
                    const splitsSum = finalSplits.reduce((sum, s) => sum + s.amountOwed, 0);
                    const creatorShare = total - splitsSum;
                    
                    // Round to 2 decimal places for BigDecimal precision
                    const creatorShareRounded = Math.round(creatorShare * 100) / 100;
                    
                    finalSplits.push({
                        userId: user.userId,
                        amountOwed: creatorShareRounded
                    });
                    
                    // Verify the sum matches total (account for rounding)
                    const finalSum = finalSplits.reduce((sum, s) => sum + s.amountOwed, 0);
                    const totalRounded = Math.round(parseFloat(totalAmount) * 100) / 100;
                    if (Math.abs(finalSum - totalRounded) > 0.01) {
                        // Adjust creator's share to make exact
                        const adjustment = totalRounded - (finalSum - creatorShareRounded);
                        const creatorSplit = finalSplits.find(s => s.userId === user.userId);
                        if (creatorSplit) {
                            creatorSplit.amountOwed = Math.round(adjustment * 100) / 100;
                        }
                    }
                }
            }
        }
        
        // For individual expenses (no group), don't include splits
        // Round total amount to 2 decimal places for BigDecimal precision
        const totalAmountRounded = Math.round(parseFloat(totalAmount) * 100) / 100;
        
        const expenseData = {
            groupId: selectedGroup ? selectedGroup.id : null,
            description,
            totalAmount: totalAmountRounded,
            paidByUserId: user.userId
        };
        
        // Only add splits for group expenses
        if (selectedGroup && finalSplits.length > 0) {
            expenseData.splits = finalSplits;
        }
        
        try {
            await API.createExpense(expenseData);
            setShowCreateModal(false);
            resetForm();
            loadExpenses();
            if (onRefresh) onRefresh();
        } catch (err) {
            setError(err.message);
        }
    };
    
    const resetForm = () => {
        setDescription('');
        setTotalAmount('');
        setSplits([{ userId: '', amountOwed: '' }]);
        setIsSplitEqually(false);
    };
    
    const addSplit = () => {
        setSplits([...splits, { userId: '', amountOwed: '' }]);
    };
    
    const removeSplit = (index) => {
        setSplits(splits.filter((_, i) => i !== index));
    };
    
    const updateSplit = (index, field, value) => {
        if (field === 'amountOwed') {
            setIsSplitEqually(false);
        }
        const newSplits = [...splits];
        newSplits[index][field] = value;
        setSplits(newSplits);
    };
    
    const handleMarkAsPaid = async (expenseId, userId) => {
        try {
            await API.markSplitAsPaid(expenseId, userId);
            loadExpenses();
            if (onRefresh) onRefresh();
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    const handleDeleteExpense = async (expenseId) => {
        if (!window.confirm('Are you sure you want to delete this expense?')) {
            return;
        }
        
        try {
            await API.deleteExpense(expenseId);
            loadExpenses();
            if (onRefresh) onRefresh();
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    if (loading) {
        return (
            <Card>
                <div className="flex justify-center items-center h-64">
                    <Spinner />
                </div>
            </Card>
        );
    }
    
    return (
        <div className="space-y-6">
            {selectedGroup && (
                <div className="flex items-center gap-4">
                    <Button variant="secondary" onClick={onBack}>
                        ← Back to Groups
                    </Button>
                    <h2 className="text-2xl font-bold text-blue-400">
                        Expenses for: {selectedGroup.name}
                    </h2>
                </div>
            )}
            
            {!selectedGroup && (
                <div>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-bold text-blue-400">Individual Expenses</h2>
                        <Button onClick={() => setShowCreateModal(true)}>+ Add Expense</Button>
                    </div>
                    
                    {/* Monthly Expense Summary Table */}
                    {expenses.length > 0 && (
                        <MonthlyExpenseSummary expenses={expenses} user={user} />
                    )}
                </div>
            )}
            
            <ErrorMessage message={error} onClose={() => setError(null)} />
            
            {expenses.length === 0 ? (
                <Card>
                    <div className="text-center py-12">
                        <p className="text-gray-400 text-lg mb-4">No expenses found</p>
                        <Button onClick={() => setShowCreateModal(true)}>Create First Expense</Button>
                    </div>
                </Card>
            ) : (
                <div className="space-y-4">
                    <div className="text-sm text-gray-400 mb-2">
                        {selectedGroup 
                            ? `Showing all expenses for this group`
                            : `Showing your personal expenses (expenses you paid)`
                        }
                    </div>
                    {expenses.map(expense => (
                        <Card key={expense.id}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-blue-400 mb-2">
                                        {expense.description}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-400">Total: </span>
                                            <span className="text-green-400 font-semibold">
                                                {formatCurrency(parseFloat(expense.totalAmount))}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-400">Paid by: </span>
                                            <span className="text-blue-300">{expense.paidByUserId}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-400">Date: </span>
                                            <span className="text-gray-300">{formatDate(expense.date)}</span>
                                        </div>
                                    </div>
                                </div>
                                <Button 
                                    variant="danger"
                                    onClick={() => handleDeleteExpense(expense.id)}
                                    className="text-sm"
                                >
                                    Delete
                                </Button>
                            </div>
                            
                                    {expense.groupId && expense.splits && expense.splits.length > 0 && (
                                        <div className="border-t border-blue-600 pt-4">
                                            <div className="text-sm font-semibold text-gray-400 mb-2">Splits:</div>
                                            <div className="space-y-2">
                                                {/* Filter out the payer from splits - they already paid */}
                                                {expense.splits
                                                    .filter(split => split.userId !== expense.paidByUserId)
                                                    .map((split, index) => (
                                        <div 
                                            key={index}
                                            className="flex justify-between items-center bg-gray-800 p-3 rounded-lg"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-blue-300">{split.userId}</span>
                                                <span className="text-gray-400">owes</span>
                                                <span className="text-white font-semibold">
                                                    {formatCurrency(parseFloat(split.amountOwed))}
                                                </span>
                                                {split.paid && (
                                                    <span className="bg-green-900 text-green-300 px-2 py-1 rounded text-xs">
                                                        ✓ Paid
                                                    </span>
                                                )}
                                                {!split.paid && (
                                                    <span className="bg-red-900 text-red-300 px-2 py-1 rounded text-xs">
                                                        Unpaid
                                                    </span>
                                                )}
                                            </div>
                                            {!split.paid && (
                                                (expense.paidByUserId === user.userId || split.userId === user.userId) && (
                                                    <Button
                                                        variant="success"
                                                        onClick={() => handleMarkAsPaid(expense.id, split.userId)}
                                                        className="text-xs"
                                                    >
                                                        Mark Paid
                                                    </Button>
                                                )
                                            )}
                                        </div>
                                    ))}
                                            </div>
                                        </div>
                                    )}
                                    {!expense.groupId && (
                                        <div className="border-t border-blue-600 pt-4">
                                            <div className="text-sm text-gray-400 italic">
                                                Personal expense - No splits (for tracking purposes only)
                                            </div>
                                        </div>
                                    )}
                        </Card>
                    ))}
                </div>
            )}
            
            {selectedGroup && (
                <Button onClick={() => setShowCreateModal(true)}>+ Add Expense to Group</Button>
            )}
            
            <Modal
                isOpen={showCreateModal}
                onClose={() => {
                    setShowCreateModal(false);
                    resetForm();
                }}
                title="Add New Expense"
            >
                <form onSubmit={handleCreateExpense}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Description
                            </label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Pizza Night"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Total Amount
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                value={totalAmount}
                                onChange={(e) => setTotalAmount(e.target.value)}
                                required
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="45.50"
                            />
                        </div>
                        {selectedGroup && (
                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">
                                    Splits (Who owes what)
                                </label>
                                <div className="bg-blue-900 border border-blue-700 rounded-lg p-2 mb-3">
                                    <p className="text-xs text-blue-200">
                                        💡 <strong>Note:</strong> You ({user.userId}) already paid this expense, so you won't be included in the splits. 
                                        Only add other members who need to pay you back.
                                    </p>
                                </div>
                                <div className="flex items-center mb-2">
                                    <input
                                        type="checkbox"
                                        id="splitEqually"
                                        checked={isSplitEqually}
                                        onChange={(e) => setIsSplitEqually(e.target.checked)}
                                        className="h-4 w-4 text-blue-600 rounded"
                                    />
                                    <label htmlFor="splitEqually" className="ml-2 text-gray-300">
                                        Split Equally
                                    </label>
                                </div>
                                <div className="space-y-2">
                                    {splits.map((split, index) => (
                                        <div key={index} className="flex flex-col gap-2">
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={split.userId}
                                                    onChange={(e) => updateSplit(index, 'userId', e.target.value)}
                                                    required={selectedGroup !== null}
                                                    placeholder="User ID (not your own)"
                                                    className={`flex-1 px-4 py-2 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                        split.userId === user.userId ? 'border-red-500' : 'border-gray-700'
                                                    }`}
                                                />
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={isSplitEqually ? calculatedAmounts[index] || '0.00' : split.amountOwed}
                                                    onChange={(e) => updateSplit(index, 'amountOwed', e.target.value)}
                                                    required={selectedGroup !== null && split.userId !== user.userId}
                                                    disabled={isSplitEqually || split.userId === user.userId}
                                                    placeholder="Amount"
                                                    className={`flex-1 px-4 py-2 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                        split.userId === user.userId ? 'border-red-500 opacity-50 cursor-not-allowed' : 'border-gray-700'
                                                    } ${isSplitEqually ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                                {splits.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSplit(index)}
                                                        className="text-red-400 hover:text-red-300 px-2"
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </div>
                                            {split.userId === user.userId && (
                                                <p className="text-xs text-red-400 italic">
                                                    ⚠️ You're the creator - you won't be included in splits (you already paid)
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={addSplit}
                                        className="w-full text-sm"
                                    >
                                        + Add Split
                                    </Button>
                                </div>
                            </div>
                        )}
                        {!selectedGroup && (
                            <div className="bg-blue-900 border border-blue-700 rounded-lg p-3">
                                <p className="text-sm text-blue-200">
                                    💡 <strong>Personal Expense:</strong> This expense will be tracked for your personal spending history. 
                                    No splits needed - you're just recording where your money went!
                                </p>
                            </div>
                        )}
                        <div className="flex gap-2 justify-end">
                            <Button 
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    setShowCreateModal(false);
                                    resetForm();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Create Expense</Button>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

