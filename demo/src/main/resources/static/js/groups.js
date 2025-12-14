// Group Management Components

const { useState, useEffect } = React;

function GroupsPage({ user, selectedGroup, onSelectGroup, onRefresh }) {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupMembers, setNewGroupMembers] = useState('');
    
    // If selectedGroup is passed, show that group's expenses
    const [groupExpenses, setGroupExpenses] = useState([]);
    const [expensesLoading, setExpensesLoading] = useState(false);
    
    // Expense creation state (when viewing a group)
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [expenseDescription, setExpenseDescription] = useState('');
    const [expenseTotalAmount, setExpenseTotalAmount] = useState('');
    const [expenseSplits, setExpenseSplits] = useState([]);
    const [isExpenseSplitEqually, setIsExpenseSplitEqually] = useState(false);
    const [expenseCalculatedAmounts, setExpenseCalculatedAmounts] = useState([]);
    
    useEffect(() => {
        loadGroups();
    }, []);
    
    useEffect(() => {
        if (selectedGroup) {
            loadGroupExpenses(selectedGroup.id);
            // Initialize splits with group members (excluding creator)
            const otherMembers = selectedGroup.members 
                ? selectedGroup.members.filter(m => m !== user.userId)
                : [];
            if (otherMembers.length > 0) {
                setExpenseSplits(otherMembers.map(m => ({ userId: m, amountOwed: '' })));
            } else {
                setExpenseSplits([{ userId: '', amountOwed: '' }]);
            }
        }
    }, [selectedGroup]);
    
    // Calculate equal splits for expense
    useEffect(() => {
        if (isExpenseSplitEqually && expenseTotalAmount && selectedGroup && expenseSplits.length > 0) {
            const total = parseFloat(expenseTotalAmount) || 0;
            const splitsExcludingCreator = expenseSplits.filter(
                s => s.userId !== user.userId && s.userId.trim() !== ''
            );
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
                
                const newAmounts = expenseSplits.map((split) => {
                    if (split.userId === user.userId) {
                        return '0.00';
                    }
                    const filteredIndex = splitsExcludingCreator.findIndex(s => s.userId === split.userId);
                    if (filteredIndex === 0) {
                        return (roundedAmount + remainder).toFixed(2);
                    }
                    return roundedAmount.toFixed(2);
                });
                setExpenseCalculatedAmounts(newAmounts);
            }
        }
    }, [expenseTotalAmount, expenseSplits.length, isExpenseSplitEqually, user.userId, selectedGroup]);
    
    const loadGroupExpenses = async (groupId) => {
        setExpensesLoading(true);
        try {
            const data = await API.getExpenses(groupId);
            setGroupExpenses(data);
        } catch (err) {
            console.error('Error loading group expenses:', err);
        } finally {
            setExpensesLoading(false);
        }
    };
    
    const loadGroups = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await API.getGroups();
            setGroups(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    const handleCreateGroup = async (e) => {
        e.preventDefault();
        setError(null);
        
        const memberList = newGroupMembers.split(',').map(m => m.trim()).filter(m => m.length > 0);
        
        try {
            await API.createGroup({
                name: newGroupName,
                members: memberList
            });
            setShowCreateModal(false);
            setNewGroupName('');
            setNewGroupMembers('');
            loadGroups();
        } catch (err) {
            setError(err.message);
        }
    };
    
    const handleDeleteGroup = async (groupId) => {
        if (!window.confirm('Are you sure you want to delete this group? This will not delete its expenses.')) {
            return;
        }
        
        try {
            await API.deleteGroup(groupId);
            loadGroups();
        } catch (err) {
            setError(err.message);
            alert(`Error: ${err.message}`);
        }
    };
    
    const handleAddMember = async (groupId) => {
        const userId = prompt('Enter user ID to add:');
        if (!userId) return;
        
        try {
            await API.addMemberToGroup(groupId, userId.trim());
            loadGroups();
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    const handleRemoveMember = async (groupId, userId) => {
        if (!window.confirm(`Remove ${userId} from group?`)) return;
        
        try {
            await API.removeMemberFromGroup(groupId, userId);
            loadGroups();
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    // Expense creation handlers
    const handleCreateExpense = async (e) => {
        e.preventDefault();
        
        // First, ensure creator is NOT in the splits at all
        const validSplits = expenseSplits.filter(
            s => s.userId !== user.userId && s.userId && s.userId.trim() !== ''
        );
        
        if (validSplits.length === 0) {
            alert('Please add at least one member to split the expense with.');
            return;
        }
        
        let finalSplits = [];
        if (isExpenseSplitEqually) {
            const total = parseFloat(expenseTotalAmount) || 0;
            
            // Calculate based on total group members (including creator)
            const totalPeopleInGroup = selectedGroup.members ? selectedGroup.members.length : validSplits.length + 1;
            const numSplits = validSplits.length;
            
            // Calculate amounts in cents to avoid floating point errors
            const totalCents = Math.round(total * 100);
            const amountPerPersonCents = Math.floor(totalCents / totalPeopleInGroup);
            const creatorShareCents = amountPerPersonCents;
            const remainingCents = totalCents - creatorShareCents;
            const amountPerOtherCents = Math.floor(remainingCents / numSplits);
            const remainderCents = remainingCents - (amountPerOtherCents * numSplits);
            
            // Store splits with cents values for exact calculation
            const splitsWithCents = validSplits.map((split, index) => {
                let amountCents = amountPerOtherCents;
                if (index === 0) {
                    amountCents = amountPerOtherCents + remainderCents;
                }
                return {
                    userId: split.userId,
                    amountCents: amountCents,
                    amountOwed: amountCents / 100 // For display/JSON
                };
            });
            
            // Calculate total splits in cents
            let splitsTotalCents = 0;
            splitsWithCents.forEach(s => splitsTotalCents += s.amountCents);
            
            // Creator's share to make total exact
            const creatorShareCentsFinal = totalCents - splitsTotalCents;
            
            // Build final splits array - use exact division (cents / 100) to avoid rounding errors
            finalSplits = splitsWithCents.map(s => ({
                userId: s.userId,
                amountOwed: s.amountCents / 100  // Direct division, no rounding needed since amountCents is integer
            }));
            
            // Add creator's share (will be filtered by backend after validation)
            // Use exact division - creatorShareCentsFinal is already an integer in cents
            finalSplits.push({
                userId: user.userId,
                amountOwed: creatorShareCentsFinal / 100  // Direct division, no rounding needed
            });
            
            // Verify: splitsTotalCents + creatorShareCentsFinal should equal totalCents
            const verifyTotal = splitsTotalCents + creatorShareCentsFinal;
            if (verifyTotal !== totalCents) {
                console.error('Split calculation error:', {
                    splitsTotalCents,
                    creatorShareCentsFinal,
                    verifyTotal,
                    totalCents,
                    diff: totalCents - verifyTotal
                });
            }
        } else {
            finalSplits = validSplits
                .map(s => ({
                    userId: s.userId,
                    amountOwed: parseFloat(s.amountOwed || 0)
                }))
                .filter(s => s.amountOwed > 0);
        }
        
        // Final safety check - ensure creator is NOT in splits
        finalSplits = finalSplits.filter(s => s.userId !== user.userId);
        
        if (finalSplits.length === 0) {
            alert('Please add at least one valid member with a valid amount to split the expense.');
            return;
        }
        
        // For manual splits, calculate creator's share to ensure total is exact
        if (!isExpenseSplitEqually && finalSplits.length > 0) {
            const total = parseFloat(expenseTotalAmount) || 0;
            const totalCents = Math.round(total * 100);
            
            // Convert splits to cents
            let splitsTotalCents = 0;
            finalSplits.forEach(split => {
                splitsTotalCents += Math.round(parseFloat(split.amountOwed) * 100);
            });
            
            // Creator's share is the difference
            const creatorShareCents = totalCents - splitsTotalCents;
            
            // Add creator's share (backend expects splits to sum to total)
            // Round to 2 decimal places for BigDecimal precision
            finalSplits.push({
                userId: user.userId,
                amountOwed: Math.round((creatorShareCents / 100) * 100) / 100
            });
        }
        
        // Round total amount to 2 decimal places for BigDecimal precision
        const totalAmountRounded = Math.round(parseFloat(expenseTotalAmount) * 100) / 100;
        
        const expenseData = {
            groupId: selectedGroup.id,
            description: expenseDescription,
            totalAmount: totalAmountRounded,
            paidByUserId: user.userId
        };
        
        if (finalSplits.length > 0) {
            expenseData.splits = finalSplits;
        }
        
        // Final verification: ensure splits sum equals totalAmount exactly (using cents)
        if (expenseData.splits && expenseData.splits.length > 0) {
            // Convert all to cents for exact comparison
            const totalCentsVerify = Math.round(expenseData.totalAmount * 100);
            let splitsTotalCentsVerify = 0;
            
            expenseData.splits.forEach(split => {
                // Convert amount to cents and add
                splitsTotalCentsVerify += Math.round(parseFloat(split.amountOwed || 0) * 100);
            });
            
            // Check if there's a difference
            if (splitsTotalCentsVerify !== totalCentsVerify) {
                // Adjust creator's share to make it exact
                const differenceCents = totalCentsVerify - splitsTotalCentsVerify;
                const creatorSplit = expenseData.splits.find(s => s.userId === user.userId);
                if (creatorSplit) {
                    const oldAmount = parseFloat(creatorSplit.amountOwed || 0);
                    const currentCents = Math.round(oldAmount * 100);
                    const newCents = currentCents + differenceCents;
                    creatorSplit.amountOwed = newCents / 100;  // Exact division
                    
                    console.log('Adjusted creator share:', {
                        old: oldAmount,
                        adjustment: differenceCents / 100,
                        new: creatorSplit.amountOwed
                    });
                }
            }
        }
        
        // Debug: Log the expense data being sent
        console.log('Expense data being sent:', {
            totalAmount: expenseData.totalAmount,
            splitsCount: expenseData.splits ? expenseData.splits.length : 0,
            splits: expenseData.splits,
            splitsSum: expenseData.splits ? expenseData.splits.reduce((sum, s) => sum + parseFloat(s.amountOwed || 0), 0) : 0
        });
        
        try {
            console.log('Sending expense data:', JSON.stringify(expenseData, null, 2));
            const result = await API.createExpense(expenseData);
            console.log('Expense created successfully:', result);
            setShowExpenseModal(false);
            setExpenseDescription('');
            setExpenseTotalAmount('');
            setExpenseSplits(selectedGroup.members 
                ? selectedGroup.members.filter(m => m !== user.userId).map(m => ({ userId: m, amountOwed: '' }))
                : [{ userId: '', amountOwed: '' }]
            );
            setIsExpenseSplitEqually(false);
            loadGroupExpenses(selectedGroup.id);
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error('Error creating expense:', err);
            console.error('Error details:', {
                message: err.message,
                stack: err.stack
            });
            alert(`Error: ${err.message || 'Failed to create expense. Check console for details.'}`);
        }
    };
    
    const addExpenseSplit = () => {
        // Don't allow adding if user tries to add themselves
        const currentUserInSplits = expenseSplits.some(s => s.userId === user.userId);
        if (!currentUserInSplits) {
            setExpenseSplits([...expenseSplits, { userId: '', amountOwed: '' }]);
        }
    };
    
    const removeExpenseSplit = (index) => {
        setExpenseSplits(expenseSplits.filter((_, i) => i !== index));
    };
    
    const updateExpenseSplit = (index, field, value) => {
        if (field === 'amountOwed') {
            setIsExpenseSplitEqually(false);
        }
        const newSplits = [...expenseSplits];
        
        // If user is trying to set userId to themselves, prevent it
        if (field === 'userId' && value === user.userId) {
            alert(`You cannot add yourself (${user.userId}) to the splits because you already paid the expense.`);
            return;
        }
        
        newSplits[index][field] = value;
        // Filter out any instances where user accidentally added themselves
        const filteredSplits = newSplits.filter(s => s.userId !== user.userId || !s.userId);
        setExpenseSplits(filteredSplits.length > 0 ? filteredSplits : [{ userId: '', amountOwed: '' }]);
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
    
    // If a group is selected, show its expenses
    if (selectedGroup) {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button 
                        variant="secondary"
                        onClick={() => onSelectGroup(null)}
                    >
                        ← Back to Groups
                    </Button>
                    <h2 className="text-3xl font-bold text-blue-400">
                        Expenses for: {selectedGroup.name}
                    </h2>
                </div>
                <p className="text-gray-400">
                    Showing all expenses for this group.
                </p>
                
                {expensesLoading ? (
                    <Card>
                        <div className="flex justify-center items-center h-64">
                            <Spinner />
                        </div>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        <div className="flex justify-end">
                            <Button onClick={() => setShowExpenseModal(true)}>
                                + Add Expense to Group
                            </Button>
                        </div>
                        {groupExpenses.length === 0 ? (
                            <Card>
                                <div className="text-center py-12">
                                    <p className="text-gray-400 text-lg">No expenses found for this group</p>
                                </div>
                            </Card>
                        ) : (
                            groupExpenses.map(expense => {
                                // Filter out the payer from splits display (for old expenses)
                                const filteredSplits = expense.splits ? expense.splits.filter(
                                    split => split.userId !== expense.paidByUserId
                                ) : [];
                                
                                return (
                            <Card key={expense.id}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-blue-400 mb-2">{expense.description}</h3>
                                        <div className="text-sm text-gray-400 space-y-1">
                                            <div>Total: <span className="text-green-400 font-semibold">{formatCurrency(expense.totalAmount)}</span></div>
                                            <div>Paid by: <span className="text-blue-300">{expense.paidByUserId}</span></div>
                                            <div>Date: <span>{formatDate(expense.date)}</span></div>
                                        </div>
                                    </div>
                                    <Button 
                                        variant="danger"
                                        onClick={async () => {
                                            if (window.confirm('Delete this expense?')) {
                                                try {
                                                    await API.deleteExpense(expense.id);
                                                    loadGroupExpenses(selectedGroup.id);
                                                    if (onRefresh) onRefresh();
                                                } catch (err) {
                                                    alert(`Error: ${err.message}`);
                                                }
                                            }
                                        }}
                                    >
                                        Delete
                                    </Button>
                                </div>
                                
                                {filteredSplits && filteredSplits.length > 0 && (
                                    <div className="border-t border-blue-600 pt-4">
                                        <div className="text-sm font-semibold text-gray-400 mb-2">Splits:</div>
                                        <div className="space-y-2">
                                            {filteredSplits.map((split, index) => (
                                                <div 
                                                    key={index}
                                                    className="flex justify-between items-center bg-gray-800 p-3 rounded-lg"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-gray-300">{split.userId} owes {formatCurrency(split.amountOwed)}</span>
                                                        {split.paid ? (
                                                            <span className="text-green-400 text-sm">✓ Paid</span>
                                                        ) : (
                                                            <span className="text-red-400 text-sm">Unpaid</span>
                                                        )}
                                                    </div>
                                                    {!split.paid && split.userId !== expense.paidByUserId && (
                                                        <Button
                                                            variant="secondary"
                                                            onClick={async () => {
                                                                try {
                                                                    await API.markSplitAsPaid(expense.id, split.userId);
                                                                    loadGroupExpenses(selectedGroup.id);
                                                                    if (onRefresh) onRefresh();
                                                                } catch (err) {
                                                                    alert(`Error: ${err.message}`);
                                                                }
                                                            }}
                                                            className="text-xs"
                                                        >
                                                            Mark Paid
                                                        </Button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Card>
                            );
                        })
                        )}
                    </div>
                )}
                
                {/* Expense Creation Modal */}
                <Modal
                    isOpen={showExpenseModal}
                    onClose={() => {
                        setShowExpenseModal(false);
                        setExpenseDescription('');
                        setExpenseTotalAmount('');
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
                                    value={expenseDescription}
                                    onChange={(e) => setExpenseDescription(e.target.value)}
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
                                    value={expenseTotalAmount}
                                    onChange={(e) => setExpenseTotalAmount(e.target.value)}
                                    required
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="45.50"
                                />
                            </div>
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
                                        id="expenseSplitEqually"
                                        checked={isExpenseSplitEqually}
                                        onChange={(e) => setIsExpenseSplitEqually(e.target.checked)}
                                        className="h-4 w-4 text-blue-600 rounded"
                                    />
                                    <label htmlFor="expenseSplitEqually" className="ml-2 text-gray-300">
                                        Split Equally
                                    </label>
                                </div>
                                <div className="space-y-2">
                                    {expenseSplits.map((split, index) => (
                                        <div key={index} className="flex flex-col gap-2">
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={split.userId}
                                                    onChange={(e) => updateExpenseSplit(index, 'userId', e.target.value)}
                                                    required
                                                    placeholder="User ID (not your own)"
                                                    className={`flex-1 px-4 py-2 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                        split.userId === user.userId ? 'border-red-500' : 'border-gray-700'
                                                    }`}
                                                />
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={isExpenseSplitEqually ? expenseCalculatedAmounts[index] || '0.00' : split.amountOwed}
                                                    onChange={(e) => updateExpenseSplit(index, 'amountOwed', e.target.value)}
                                                    required={split.userId !== user.userId}
                                                    disabled={isExpenseSplitEqually || split.userId === user.userId}
                                                    placeholder="Amount"
                                                    className={`flex-1 px-4 py-2 bg-gray-800 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                        split.userId === user.userId ? 'border-red-500 opacity-50 cursor-not-allowed' : 'border-gray-700'
                                                    } ${isExpenseSplitEqually ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                                {expenseSplits.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeExpenseSplit(index)}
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
                                        onClick={addExpenseSplit}
                                        className="w-full text-sm"
                                    >
                                        + Add Split
                                    </Button>
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => {
                                        setShowExpenseModal(false);
                                        setExpenseDescription('');
                                        setExpenseTotalAmount('');
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    Create Expense
                                </Button>
                            </div>
                        </div>
                    </form>
                </Modal>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-blue-400">My Groups</h2>
                <Button onClick={() => setShowCreateModal(true)}>+ Create Group</Button>
            </div>
            
            <ErrorMessage message={error} onClose={() => setError(null)} />
            
            {groups.length === 0 ? (
                <Card>
                    <div className="text-center py-12">
                        <p className="text-gray-400 text-lg mb-4">No groups found</p>
                        <p className="text-gray-500">Create a group to start splitting expenses with others!</p>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {groups.map(group => (
                        <Card key={group.id}>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-blue-400 mb-2">{group.name}</h3>
                                    <div className="text-sm text-gray-400 mb-2">
                                        Admin: <span className="text-blue-300">{group.adminUserId}</span>
                                    </div>
                                </div>
                                {group.adminUserId === user.userId && (
                                    <Button 
                                        variant="danger" 
                                        onClick={() => handleDeleteGroup(group.id)}
                                        className="text-sm"
                                    >
                                        Delete
                                    </Button>
                                )}
                            </div>
                            
                            <div className="mb-4">
                                <div className="text-sm font-semibold text-gray-400 mb-2">Members:</div>
                                <div className="flex flex-wrap gap-2">
                                    {group.members && group.members.length > 0 ? (
                                        group.members.map(memberId => (
                                            <span 
                                                key={memberId}
                                                className="bg-blue-900 text-blue-200 px-3 py-1 rounded-lg text-sm flex items-center gap-2"
                                            >
                                                {memberId}
                                                {(group.adminUserId === user.userId || memberId === user.userId) && (
                                                    <button
                                                        onClick={() => handleRemoveMember(group.id, memberId)}
                                                        className="text-red-400 hover:text-red-300"
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-500">No members</span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex gap-2">
                                {group.adminUserId === user.userId && (
                                    <Button 
                                        variant="secondary"
                                        onClick={() => handleAddMember(group.id)}
                                        className="text-sm flex-1"
                                    >
                                        + Add Member
                                    </Button>
                                )}
                                <Button 
                                    onClick={() => onSelectGroup(group)}
                                    className="text-sm flex-1"
                                >
                                    View Expenses
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
            
            <Modal 
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Create New Group"
            >
                <form onSubmit={handleCreateGroup}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Group Name
                            </label>
                            <input
                                type="text"
                                value={newGroupName}
                                onChange={(e) => setNewGroupName(e.target.value)}
                                required
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Apartment Mates"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Members (comma-separated user IDs)
                            </label>
                            <input
                                type="text"
                                value={newGroupMembers}
                                onChange={(e) => setNewGroupMembers(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., user-a, user-b, user-c"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                You will be added as the admin and a member automatically.
                            </p>
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button 
                                type="button"
                                variant="secondary"
                                onClick={() => setShowCreateModal(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Create Group</Button>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

